import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Animated,
  Dimensions,
} from 'react-native';
import { Message, MessageType } from '../../../shared/types/mesh';
import { MessageBubble } from '../components/MessageBubble';
import { DNCController } from '../services/DNCController';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export const ChatScreen: React.FC = ({ navigation }: any) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [selectedRecipient, setSelectedRecipient] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const flatListRef = useRef<FlatList>(null);
  const dncController = DNCController.getInstance();

  useEffect(() => {
    startFadeAnimation();
    loadMessages();
  }, []);

  const startFadeAnimation = () => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  };

  const loadMessages = () => {
    // Load mock messages for demonstration
    const mockMessages: Message[] = [
      {
        id: 'MSG_001',
        senderId: 'NODE_001',
        recipientId: 'LOCAL_NODE',
        content: 'Hello! Welcome to the DNC network!',
        timestamp: Date.now() - 300000,
        type: MessageType.TEXT,
        priority: 1,
        encrypted: true,
        delivered: true,
      },
      {
        id: 'MSG_002',
        senderId: 'LOCAL_NODE',
        recipientId: 'NODE_001',
        content: 'Thanks! This is amazing technology!',
        timestamp: Date.now() - 240000,
        type: MessageType.TEXT,
        priority: 1,
        encrypted: true,
        delivered: true,
      },
      {
        id: 'MSG_003',
        senderId: 'NODE_002',
        recipientId: 'LOCAL_NODE',
        content: 'The mesh network is working perfectly!',
        timestamp: Date.now() - 180000,
        type: MessageType.TEXT,
        priority: 2,
        encrypted: true,
        delivered: true,
      },
      {
        id: 'MSG_004',
        senderId: 'LOCAL_NODE',
        recipientId: 'NODE_002',
        content: 'Yes, the 4-layer protocol is impressive!',
        timestamp: Date.now() - 120000,
        type: MessageType.TEXT,
        priority: 1,
        encrypted: true,
        delivered: true,
      },
    ];
    setMessages(mockMessages);
  };

  const sendMessage = async () => {
    if (!inputText.trim() || !selectedRecipient) {
      Alert.alert('Error', 'Please select a recipient and enter a message');
      return;
    }

    const newMessage: Message = {
      id: `MSG_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      senderId: 'LOCAL_NODE',
      recipientId: selectedRecipient,
      content: inputText.trim(),
      timestamp: Date.now(),
      type: MessageType.TEXT,
      priority: 1,
      encrypted: true,
      delivered: false,
    };

    // Add message to local state immediately
    setMessages(prev => [...prev, newMessage]);
    setInputText('');
    setIsTyping(false);

    // Scroll to bottom
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);

    try {
      // Send message via DNC controller
      const success = await dncController.sendMessage(selectedRecipient, newMessage.content);
      
      if (success) {
        // Update message as delivered
        setMessages(prev => 
          prev.map(msg => 
            msg.id === newMessage.id 
              ? { ...msg, delivered: true }
              : msg
          )
        );
      } else {
        Alert.alert('Error', 'Failed to send message. Please try again.');
      }
    } catch (error) {
      console.error('Send message failed:', error);
      Alert.alert('Error', 'Failed to send message. Please try again.');
    }
  };

  const selectRecipient = () => {
    Alert.alert(
      'Select Recipient',
      'Choose a node to send messages to:',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'NODE_001', onPress: () => setSelectedRecipient('NODE_001') },
        { text: 'NODE_002', onPress: () => setSelectedRecipient('NODE_002') },
        { text: 'Broadcast', onPress: () => setSelectedRecipient('BROADCAST') },
      ]
    );
  };

  const broadcastMessage = async () => {
    if (!inputText.trim()) {
      Alert.alert('Error', 'Please enter a message to broadcast');
      return;
    }

    try {
      await dncController.broadcastMessage(inputText.trim());
      setInputText('');
      Alert.alert('Success', 'Message broadcasted to all nodes');
    } catch (error) {
      console.error('Broadcast failed:', error);
      Alert.alert('Error', 'Failed to broadcast message');
    }
  };

  const renderMessage = ({ item, index }: { item: Message; index: number }) => {
    const isOwn = item.senderId === 'LOCAL_NODE';
    const showTimestamp = index === 0 || 
      (messages[index - 1] && 
       item.timestamp - messages[index - 1].timestamp > 300000); // 5 minutes

    return (
      <MessageBubble
        message={item}
        isOwn={isOwn}
        onPress={() => {
          Alert.alert(
            'Message Details',
            `ID: ${item.id}\nType: ${item.type}\nPriority: ${item.priority}\nEncrypted: ${item.encrypted ? 'Yes' : 'No'}\nDelivered: ${item.delivered ? 'Yes' : 'No'}`,
            [{ text: 'OK' }]
          );
        }}
        showTimestamp={showTimestamp}
        showStatus={isOwn}
      />
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>💬</Text>
      <Text style={styles.emptyTitle}>No Messages Yet</Text>
      <Text style={styles.emptySubtitle}>
        Select a recipient and start chatting!
      </Text>
    </View>
  );

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>DNC Chat</Text>
            <Text style={styles.headerSubtitle}>
              {selectedRecipient ? `To: ${selectedRecipient}` : 'Select a recipient'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.recipientButton}
            onPress={selectRecipient}
          >
            <Text style={styles.recipientButtonText}>👥</Text>
          </TouchableOpacity>
        </View>

        {/* Messages List */}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          style={styles.messagesList}
          contentContainerStyle={styles.messagesContainer}
          ListEmptyComponent={renderEmptyState}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />

        {/* Input Area */}
        <View style={styles.inputContainer}>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.textInput}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Type a message..."
              placeholderTextColor="#AAAAAA"
              multiline
              maxLength={1000}
              onFocus={() => setIsTyping(true)}
              onBlur={() => setIsTyping(false)}
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                { opacity: inputText.trim() ? 1 : 0.5 }
              ]}
              onPress={sendMessage}
              disabled={!inputText.trim() || !selectedRecipient}
            >
              <Text style={styles.sendButtonText}>📤</Text>
            </TouchableOpacity>
          </View>
          
          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={selectRecipient}
            >
              <Text style={styles.actionButtonText}>
                {selectedRecipient ? `👤 ${selectedRecipient}` : '👥 Select Recipient'}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.actionButton}
              onPress={broadcastMessage}
            >
              <Text style={styles.actionButtonText}>📢 Broadcast</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0E27',
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  backButton: {
    marginRight: 12,
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '500',
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  headerSubtitle: {
    color: '#AAAAAA',
    fontSize: 12,
  },
  recipientButton: {
    padding: 8,
  },
  recipientButtonText: {
    fontSize: 20,
  },
  messagesList: {
    flex: 1,
  },
  messagesContainer: {
    padding: 16,
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtitle: {
    color: '#AAAAAA',
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  inputContainer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#333333',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  textInput: {
    flex: 1,
    backgroundColor: '#1A1A1A',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#FFFFFF',
    fontSize: 16,
    maxHeight: 100,
    marginRight: 12,
  },
  sendButton: {
    backgroundColor: '#007AFF',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonText: {
    fontSize: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    backgroundColor: '#2A2A2A',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    flex: 1,
    marginHorizontal: 4,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '500',
  },
});

export default ChatScreen;
