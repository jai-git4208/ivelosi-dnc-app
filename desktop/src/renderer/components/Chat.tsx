import React, { useState, useEffect, useRef } from 'react';
import { Message, MessageType } from '../../../shared/types/mesh';

export const Chat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [selectedRecipient, setSelectedRecipient] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadMockMessages();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadMockMessages = () => {
    const mockMessages: Message[] = [
      {
        id: 'MSG_001',
        senderId: 'NODE_001',
        recipientId: 'LOCAL_NODE',
        content: 'Hello! Welcome to the DNC network! The 4-layer protocol is working perfectly.',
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
        content: 'Thanks! This is amazing technology. The energy efficiency is incredible!',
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
        content: 'The mesh network is working perfectly with O(log n) scaling!',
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
        content: 'Yes, the blockchain trust system is impressive too!',
        timestamp: Date.now() - 120000,
        type: MessageType.TEXT,
        priority: 1,
        encrypted: true,
        delivered: true,
      },
      {
        id: 'MSG_005',
        senderId: 'NODE_003',
        recipientId: 'LOCAL_NODE',
        content: 'The adaptive scanning is saving so much battery!',
        timestamp: Date.now() - 60000,
        type: MessageType.TEXT,
        priority: 1,
        encrypted: true,
        delivered: true,
      },
    ];
    setMessages(mockMessages);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const sendMessage = () => {
    if (!inputText.trim() || !selectedRecipient) {
      alert('Please select a recipient and enter a message');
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

    setMessages(prev => [...prev, newMessage]);
    setInputText('');
    setIsTyping(false);

    // Simulate message delivery
    setTimeout(() => {
      setMessages(prev =>
        prev.map(msg =>
          msg.id === newMessage.id ? { ...msg, delivered: true } : msg
        )
      );
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const selectRecipient = () => {
    const recipients = ['NODE_001', 'NODE_002', 'NODE_003', 'BROADCAST'];
    const selection = prompt(
      `Select recipient:\n${recipients.map((r, i) => `${i + 1}. ${r}`).join('\n')}\n\nEnter number:`
    );
    
    const index = parseInt(selection || '') - 1;
    if (index >= 0 && index < recipients.length) {
      setSelectedRecipient(recipients[index]);
    }
  };

  const broadcastMessage = () => {
    if (!inputText.trim()) {
      alert('Please enter a message to broadcast');
      return;
    }

    const broadcastMsg: Message = {
      id: `BROADCAST_${Date.now()}`,
      senderId: 'LOCAL_NODE',
      recipientId: 'BROADCAST',
      content: inputText.trim(),
      timestamp: Date.now(),
      type: MessageType.TEXT,
      priority: 1,
      encrypted: true,
      delivered: true,
    };

    setMessages(prev => [...prev, broadcastMsg]);
    setInputText('');
    alert('Message broadcasted to all nodes');
  };

  const getMessageIcon = (type: MessageType): string => {
    switch (type) {
      case 'TEXT': return '💬';
      case 'IMAGE': return '🖼️';
      case 'FILE': return '📎';
      case 'VOICE': return '🎤';
      case 'SYSTEM': return '⚙️';
      default: return '💬';
    }
  };

  const getPriorityColor = (priority: number): string => {
    switch (priority) {
      case 0: return '#4CAF50';
      case 1: return '#2196F3';
      case 2: return '#FF9800';
      case 3: return '#F44336';
      default: return '#2196F3';
    }
  };

  const formatTimestamp = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  return (
    <div className="chat">
      <div className="chat-header">
        <h2>DNC Chat</h2>
        <div className="chat-controls">
          <button
            className="recipient-button"
            onClick={selectRecipient}
          >
            {selectedRecipient ? `👤 ${selectedRecipient}` : '👥 Select Recipient'}
          </button>
          <button
            className="broadcast-button"
            onClick={broadcastMessage}
            disabled={!inputText.trim()}
          >
            📢 Broadcast
          </button>
        </div>
      </div>

      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">💬</div>
            <div className="empty-title">No Messages Yet</div>
            <div className="empty-subtitle">Select a recipient and start chatting!</div>
          </div>
        ) : (
          <div className="messages-list">
            {messages.map((message, index) => {
              const isOwn = message.senderId === 'LOCAL_NODE';
              const showTimestamp = index === 0 || 
                (messages[index - 1] && 
                 message.timestamp - messages[index - 1].timestamp > 300000);

              return (
                <div
                  key={message.id}
                  className={`message ${isOwn ? 'own' : 'other'}`}
                >
                  <div className="message-header">
                    <div className="message-type">
                      {getMessageIcon(message.type)}
                    </div>
                    {message.priority > 1 && (
                      <div 
                        className="priority-indicator"
                        style={{ backgroundColor: getPriorityColor(message.priority) }}
                      />
                    )}
                    <div className="message-sender">
                      {isOwn ? 'You' : message.senderId}
                    </div>
                    {message.encrypted && (
                      <div className="encryption-indicator">🔒</div>
                    )}
                  </div>
                  
                  <div className="message-content">
                    {message.content}
                  </div>
                  
                  <div className="message-footer">
                    {showTimestamp && (
                      <div className="message-timestamp">
                        {formatTimestamp(message.timestamp)}
                      </div>
                    )}
                    {isOwn && (
                      <div className="message-status">
                        {message.delivered ? '✓✓' : '✓'}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="input-container">
        <div className="input-row">
          <textarea
            className="message-input"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={handleKeyPress}
            onFocus={() => setIsTyping(true)}
            onBlur={() => setIsTyping(false)}
            placeholder="Type a message..."
            rows={1}
            maxLength={1000}
          />
          <button
            className="send-button"
            onClick={sendMessage}
            disabled={!inputText.trim() || !selectedRecipient}
          >
            📤
          </button>
        </div>
        
        {isTyping && (
          <div className="typing-indicator">
            <span>Typing...</span>
          </div>
        )}
      </div>

      <style jsx>{`
        .chat {
          display: flex;
          flex-direction: column;
          height: 100%;
          background: #0A0E27;
        }

        .chat-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 30px;
          border-bottom: 1px solid #333333;
          background: rgba(26, 26, 26, 0.8);
        }

        .chat-header h2 {
          margin: 0;
          font-size: 24px;
          font-weight: 600;
        }

        .chat-controls {
          display: flex;
          gap: 12px;
        }

        .recipient-button,
        .broadcast-button {
          padding: 8px 16px;
          border: 1px solid #333333;
          border-radius: 20px;
          background: rgba(26, 26, 26, 0.8);
          color: #FFFFFF;
          cursor: pointer;
          font-size: 14px;
          transition: all 0.3s ease;
        }

        .recipient-button:hover,
        .broadcast-button:hover {
          background: rgba(33, 150, 243, 0.2);
          border-color: #2196F3;
        }

        .broadcast-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .messages-container {
          flex: 1;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        .empty-state {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          color: #8B8FA8;
        }

        .empty-icon {
          font-size: 48px;
          margin-bottom: 16px;
        }

        .empty-title {
          font-size: 18px;
          font-weight: 600;
          margin-bottom: 8px;
          color: #FFFFFF;
        }

        .empty-subtitle {
          font-size: 14px;
          text-align: center;
        }

        .messages-list {
          flex: 1;
          overflow-y: auto;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .message {
          max-width: 70%;
          padding: 12px 16px;
          border-radius: 18px;
          position: relative;
        }

        .message.own {
          align-self: flex-end;
          background: #007AFF;
          color: white;
          border-bottom-right-radius: 4px;
        }

        .message.other {
          align-self: flex-start;
          background: #E5E5EA;
          color: #000000;
          border-bottom-left-radius: 4px;
        }

        .message-header {
          display: flex;
          align-items: center;
          margin-bottom: 4px;
        }

        .message-type {
          font-size: 12px;
          margin-right: 4px;
        }

        .priority-indicator {
          width: 6px;
          height: 6px;
          border-radius: 3px;
          margin-right: 4px;
        }

        .message-sender {
          font-size: 12px;
          font-weight: 500;
          opacity: 0.8;
        }

        .encryption-indicator {
          font-size: 10px;
          margin-left: 8px;
          opacity: 0.7;
        }

        .message-content {
          font-size: 16px;
          line-height: 1.4;
          margin-bottom: 4px;
        }

        .message-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .message-timestamp {
          font-size: 11px;
          opacity: 0.7;
        }

        .message-status {
          font-size: 12px;
          font-weight: 500;
          margin-left: 8px;
        }

        .input-container {
          padding: 20px 30px;
          border-top: 1px solid #333333;
          background: rgba(26, 26, 26, 0.8);
        }

        .input-row {
          display: flex;
          align-items: flex-end;
          gap: 12px;
        }

        .message-input {
          flex: 1;
          background: #1A1A1A;
          border: 1px solid #333333;
          border-radius: 20px;
          padding: 12px 16px;
          color: #FFFFFF;
          font-size: 16px;
          resize: none;
          min-height: 20px;
          max-height: 100px;
          font-family: inherit;
        }

        .message-input:focus {
          outline: none;
          border-color: #007AFF;
        }

        .message-input::placeholder {
          color: #AAAAAA;
        }

        .send-button {
          background: #007AFF;
          border: none;
          border-radius: 20px;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 16px;
          transition: all 0.3s ease;
        }

        .send-button:hover {
          background: #0056CC;
        }

        .send-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .typing-indicator {
          margin-top: 8px;
          font-size: 12px;
          color: #8B8FA8;
          font-style: italic;
        }

        @media (max-width: 768px) {
          .chat-header {
            padding: 16px 20px;
          }
          
          .chat-controls {
            flex-direction: column;
            gap: 8px;
          }
          
          .recipient-button,
          .broadcast-button {
            font-size: 12px;
            padding: 6px 12px;
          }
          
          .message {
            max-width: 85%;
          }
        }
      `}</style>
    </div>
  );
};

export default Chat;
