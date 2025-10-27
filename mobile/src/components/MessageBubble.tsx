import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { Message, MessageType } from '../../../shared/types/mesh';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  showTimestamp?: boolean;
  showStatus?: boolean;
}

const { width: screenWidth } = Dimensions.get('window');
const maxBubbleWidth = screenWidth * 0.75;

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isOwn,
  onPress,
  onLongPress,
  showTimestamp = true,
  showStatus = true,
}) => {
  const [fadeAnim] = React.useState(new Animated.Value(0));

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  const getMessageIcon = (type: MessageType): string => {
    switch (type) {
      case 'TEXT':
        return '💬';
      case 'IMAGE':
        return '🖼️';
      case 'FILE':
        return '📎';
      case 'VOICE':
        return '🎤';
      case 'SYSTEM':
        return '⚙️';
      default:
        return '💬';
    }
  };

  const getStatusIcon = (delivered: boolean): string => {
    return delivered ? '✓✓' : '✓';
  };

  const getPriorityColor = (priority: number): string => {
    switch (priority) {
      case 0: // LOW
        return '#4CAF50';
      case 1: // NORMAL
        return '#2196F3';
      case 2: // HIGH
        return '#FF9800';
      case 3: // URGENT
        return '#F44336';
      default:
        return '#2196F3';
    }
  };

  const formatTimestamp = (timestamp: number): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60000) { // Less than 1 minute
      return 'Just now';
    } else if (diff < 3600000) { // Less than 1 hour
      const minutes = Math.floor(diff / 60000);
      return `${minutes}m ago`;
    } else if (diff < 86400000) { // Less than 1 day
      const hours = Math.floor(diff / 3600000);
      return `${hours}h ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const getBubbleStyle = () => {
    const baseStyle = {
      maxWidth: maxBubbleWidth,
      marginVertical: 2,
      marginHorizontal: 8,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 18,
    };

    if (isOwn) {
      return {
        ...baseStyle,
        backgroundColor: '#007AFF',
        alignSelf: 'flex-end',
        borderBottomRightRadius: 4,
      };
    } else {
      return {
        ...baseStyle,
        backgroundColor: '#E5E5EA',
        alignSelf: 'flex-start',
        borderBottomLeftRadius: 4,
      };
    }
  };

  const getTextStyle = () => {
    return {
      color: isOwn ? '#FFFFFF' : '#000000',
      fontSize: 16,
      lineHeight: 20,
    };
  };

  return (
    <Animated.View
      style={[
        styles.container,
        { opacity: fadeAnim }
      ]}
    >
      <TouchableOpacity
        style={getBubbleStyle()}
        onPress={onPress}
        onLongPress={onLongPress}
        activeOpacity={0.8}
      >
        {/* Message Type Icon */}
        <View style={styles.header}>
          <Text style={styles.typeIcon}>
            {getMessageIcon(message.type)}
          </Text>
          {message.priority > 1 && (
            <View
              style={[
                styles.priorityIndicator,
                { backgroundColor: getPriorityColor(message.priority) }
              ]}
            />
          )}
        </View>

        {/* Message Content */}
        <Text style={getTextStyle()}>
          {message.content}
        </Text>

        {/* Message Footer */}
        <View style={styles.footer}>
          {showTimestamp && (
            <Text style={[
              styles.timestamp,
              { color: isOwn ? '#FFFFFF80' : '#00000080' }
            ]}>
              {formatTimestamp(message.timestamp)}
            </Text>
          )}
          
          {showStatus && isOwn && (
            <Text style={[
              styles.status,
              { color: isOwn ? '#FFFFFF80' : '#00000080' }
            ]}>
              {getStatusIcon(message.delivered)}
            </Text>
          )}
        </View>

        {/* Encryption Indicator */}
        {message.encrypted && (
          <View style={styles.encryptionIndicator}>
            <Text style={styles.encryptionIcon}>🔒</Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  typeIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  priorityIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginLeft: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  timestamp: {
    fontSize: 11,
    fontWeight: '400',
  },
  status: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 8,
  },
  encryptionIndicator: {
    position: 'absolute',
    top: 4,
    right: 4,
  },
  encryptionIcon: {
    fontSize: 10,
    opacity: 0.7,
  },
});

export default MessageBubble;
