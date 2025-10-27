import { ValidatedNode, RoutePath, Message } from '../../types/mesh';
import { NodeValidator } from './NodeValidator';

interface CachedMessage {
  message: Message;
  recipientNid: string;
  cachedAt: number;
  retryCount: number;
}

export class RoutingEngine {
  private static instance: RoutingEngine;
  private routingTable: Map<string, RoutePath[]> = new Map();
  private activeNodes: ValidatedNode[] = [];
  private messageCache: Map<string, CachedMessage> = new Map();
  private pathSuccessRates: Map<string, number> = new Map();
  private learningRate = 0.1;
  private nodeValidator: NodeValidator;

  private constructor() {
    this.nodeValidator = NodeValidator.getInstance();
  }

  static getInstance(): RoutingEngine {
    if (!RoutingEngine.instance) {
      RoutingEngine.instance = new RoutingEngine();
    }
    return RoutingEngine.instance;
  }

  addNode(node: ValidatedNode): void {
    const exists = this.activeNodes.find(n => n.nid === node.nid);
    if (!exists) {
      this.activeNodes.push(node);
      this.recalculateRoutingTable();
    }
  }

  removeNode(nid: string): void {
    this.activeNodes = this.activeNodes.filter(n => n.nid !== nid);
    this.routingTable.delete(nid);
    this.recalculateRoutingTable();
  }

  /**
   * Send message to recipient with ML-optimized routing
   */
  async sendMessage(message: Message, recipientNid: string): Promise<boolean> {
    const route = this.findOptimalRoute(recipientNid);

    if (route) {
      return await this.transmitViaRoute(message, route);
    } else {
      // Store & forward mechanism
      this.cacheMessage(message, recipientNid);
      return false;
    }
  }

  /**
   * Find optimal route using ML-based scoring
   */
  private findOptimalRoute(destinationNid: string): RoutePath | null {
    const routes = this.routingTable.get(destinationNid);
    
    if (!routes || routes.length === 0) {
      return null;
    }

    // ML-optimized route selection
    return routes.reduce((best, route) => {
      const successRate = this.pathSuccessRates.get(route.pathId) || 0.5;
      const proximityScore = this.calculateProximityScore(route);
      const energyScore = this.calculateEnergyScore(route);

      // Weighted scoring: 50% success rate, 30% proximity, 20% energy
      const score = (successRate * 0.5) + (proximityScore * 0.3) + (energyScore * 0.2);

      const bestScore = this.calculateRouteScore(best);
      return score > bestScore ? route : best;
    });
  }

  private calculateRouteScore(route: RoutePath): number {
    const successRate = this.pathSuccessRates.get(route.pathId) || 0.5;
    const proximityScore = this.calculateProximityScore(route);
    const energyScore = this.calculateEnergyScore(route);
    return (successRate * 0.5) + (proximityScore * 0.3) + (energyScore * 0.2);
  }

  private calculateProximityScore(route: RoutePath): number {
    if (route.hops.length === 0) return 0;
    
    const avgDistance = route.hops.reduce((sum, hop) => 
      sum + hop.meshNode.distance, 0) / route.hops.length;
    
    return 1.0 / (1.0 + avgDistance);
  }

  private calculateEnergyScore(route: RoutePath): number {
    const hopCount = route.hops.length;
    return 1.0 / (1.0 + hopCount * 0.5);
  }

  /**
   * Transmit message through route hops
   */
  private async transmitViaRoute(message: Message, route: RoutePath): Promise<boolean> {
    const encryptedMessage = this.nodeValidator.encryptMessage(
      message.content,
      route.destination
    );

    if (!encryptedMessage) {
      return false;
    }

    let success = true;
    
    for (const hop of route.hops) {
      const transmitted = await this.transmitToNode(encryptedMessage, hop.nid);
      if (!transmitted) {
        success = false;
        // Try alternative path (self-healing)
        return this.findAlternativeRoute(message, route.destination);
      }
    }

    // Update ML model
    this.updatePathSuccessRate(route.pathId, success);
    
    return success;
  }

  private async transmitToNode(data: string, nodeId: string): Promise<boolean> {
    // Actual transmission via BLE/WiFi would happen here
    // Simulate 90% success rate
    return Math.random() > 0.1;
  }

  private findAlternativeRoute(message: Message, destinationNid: string): boolean {
    this.recalculateRoutingTable();
    const newRoute = this.findOptimalRoute(destinationNid);
    
    if (newRoute) {
      return this.transmitViaRoute(message, newRoute) as any;
    } else {
      this.cacheMessage(message, destinationNid);
      return false;
    }
  }

  private updatePathSuccessRate(pathId: string, success: boolean): void {
    const currentRate = this.pathSuccessRates.get(pathId) || 0.5;
    const newRate = success 
      ? currentRate + this.learningRate * (1.0 - currentRate)
      : currentRate - this.learningRate * currentRate;
    
    this.pathSuccessRates.set(pathId, Math.max(0, Math.min(1, newRate)));
  }

  /**
   * Recalculate routing table (Dijkstra-like algorithm)
   */
  private recalculateRoutingTable(): void {
    this.routingTable.clear();

    this.activeNodes.forEach(destination => {
      const paths = this.calculatePathsToNode(destination);
      if (paths.length > 0) {
        this.routingTable.set(destination.nid, paths);
      }
    });
  }

  private calculatePathsToNode(destination: ValidatedNode): RoutePath[] {
    const paths: RoutePath[] = [];
    const meshRange = 100; // 100m range

    // Direct path
    if (destination.meshNode.distance < meshRange) {
      paths.push({
        pathId: `direct_${destination.nid}`,
        destination: destination.nid,
        hops: [destination],
        totalDistance: destination.meshNode.distance,
        latency: 5,
        reliability: 0.95
      });
    }

    // Multi-hop paths via relay nodes
    const relayNodes = this.activeNodes.filter(n => 
      n.meshNode.isRelay && n.nid !== destination.nid
    );

    relayNodes.forEach(relay => {
      if (relay.meshNode.distance < meshRange) {
        paths.push({
          pathId: `relay_${relay.nid}_${destination.nid}`,
          destination: destination.nid,
          hops: [relay, destination],
          totalDistance: relay.meshNode.distance + destination.meshNode.distance,
          latency: 15,
          reliability: 0.85
        });
      }
    });

    return paths.sort((a, b) => a.totalDistance - b.totalDistance);
  }

  private cacheMessage(message: Message, recipientNid: string): void {
    this.messageCache.set(message.id, {
      message,
      recipientNid,
      cachedAt: Date.now(),
      retryCount: 0
    });

    // Retry after 30 seconds
    setTimeout(() => this.attemptCachedDelivery(message.id), 30000);
  }

  private async attemptCachedDelivery(messageId: string): Promise<void> {
    const cached = this.messageCache.get(messageId);
    if (!cached) return;

    if (cached.retryCount >= 3) {
      this.messageCache.delete(messageId);
      return;
    }

    const success = await this.sendMessage(cached.message, cached.recipientNid);
    if (success) {
      this.messageCache.delete(messageId);
    } else {
      cached.retryCount++;
      setTimeout(() => this.attemptCachedDelivery(messageId), 60000);
    }
  }

  getRoutingTable(): Map<string, RoutePath[]> {
    return this.routingTable;
  }
}
