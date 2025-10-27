import { MeshNode, ValidatedNode } from '../../types/mesh';
import { EncryptionService } from '../crypto/encryption';
import { KeyExchangeService } from '../crypto/keyExchange';

export class NodeValidator {
  private static instance: NodeValidator;
  private registeredNodes: Map<string, ValidatedNode> = new Map();
  private encryption: EncryptionService;
  private keyExchange: KeyExchangeService;

  private constructor() {
    this.encryption = EncryptionService.getInstance();
    this.keyExchange = KeyExchangeService.getInstance();
    this.keyExchange.generateKeyPair();
  }

  static getInstance(): NodeValidator {
    if (!NodeValidator.instance) {
      NodeValidator.instance = new NodeValidator();
    }
    return NodeValidator.instance;
  }

  /**
   * Validate and register a discovered node
   */
  async validateAndRegister(node: MeshNode): Promise<boolean> {
    const nid = node.nodeId;

    if (this.registeredNodes.has(nid)) {
      return true; // Already registered
    }

    try {
      // Perform cryptographic handshake
      const publicKey = await this.exchangePublicKeys(node);
      
      if (!publicKey) {
        console.error(`Key exchange failed for node ${nid}`);
        return false;
      }

      // Derive shared session key
      const sessionKey = this.keyExchange.deriveSharedSecret(publicKey);

      const validatedNode: ValidatedNode = {
        nid,
        meshNode: node,
        publicKey,
        sessionKey,
        registeredAt: Date.now(),
        lastActivity: Date.now()
      };

      this.registeredNodes.set(nid, validatedNode);
      console.log(`Node ${nid} validated and registered`);
      
      return true;
    } catch (error) {
      console.error(`Node validation failed for ${nid}:`, error);
      return false;
    }
  }

  /**
   * Exchange public keys with remote node
   */
  private async exchangePublicKeys(node: MeshNode): Promise<string | null> {
    // In production, this would involve actual network communication
    // For now, simulate the exchange
    const localPublicKey = this.keyExchange.getPublicKey();
    
    // Simulate receiving remote public key
    // In real implementation, send localPublicKey via BLE/WiFi and receive response
    const remotePublicKey = this.simulateKeyExchange(node.nodeId);
    
    return remotePublicKey;
  }

  private simulateKeyExchange(nodeId: string): string {
    // Simulate remote node's public key
    // In production, this comes from actual network communication
    return `REMOTE_PUBLIC_KEY_${nodeId}_${Date.now()}`;
  }

  /**
   * Encrypt message for specific recipient
   */
  encryptMessage(message: string, recipientNid: string): string | null {
    const node = this.registeredNodes.get(recipientNid);
    if (!node) {
      console.error(`Node ${recipientNid} not found`);
      return null;
    }

    try {
      return this.encryption.encrypt(message, node.sessionKey);
    } catch (error) {
      console.error(`Encryption failed for node ${recipientNid}:`, error);
      return null;
    }
  }

  /**
   * Decrypt message from sender
   */
  decryptMessage(encryptedData: string, senderNid: string): string | null {
    const node = this.registeredNodes.get(senderNid);
    if (!node) {
      console.error(`Node ${senderNid} not found`);
      return null;
    }

    try {
      return this.encryption.decrypt(encryptedData, node.sessionKey);
    } catch (error) {
      console.error(`Decryption failed from node ${senderNid}:`, error);
      return null;
    }
  }

  getValidatedNode(nid: string): ValidatedNode | undefined {
    return this.registeredNodes.get(nid);
  }

  getAllValidatedNodes(): ValidatedNode[] {
    return Array.from(this.registeredNodes.values());
  }

  removeNode(nid: string): void {
    this.registeredNodes.delete(nid);
  }
}
