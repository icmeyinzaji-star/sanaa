import React from 'react';
import { View, Text, StyleSheet, StatusBar } from 'react-native';
import Toast from 'react-native-toast-message';

export const toastConfig = {
  success: (props) => (
    <View style={[styles.toastContainer, styles.successContainer]}>
      <Text style={styles.title}>{props.text1 || 'Success'}</Text>
      {props.text2 && <Text style={styles.message}>{props.text2}</Text>}
    </View>
  ),
  
  error: (props) => (
    <View style={[styles.toastContainer, styles.errorContainer]}>
      <Text style={styles.title}>{props.text1 || 'Error'}</Text>
      {props.text2 && <Text style={styles.message}>{props.text2}</Text>}
    </View>
  ),
  
  info: (props) => (
    <View style={[styles.toastContainer, styles.infoContainer]}>
      <Text style={styles.title}>{props.text1 || 'Info'}</Text>
      {props.text2 && <Text style={styles.message}>{props.text2}</Text>}
    </View>
  ),
  
  warning: (props) => (
    <View style={[styles.toastContainer, styles.warningContainer]}>
      <Text style={styles.title}>{props.text1 || 'Warning'}</Text>
      {props.text2 && <Text style={styles.message}>{props.text2}</Text>}
    </View>
  ),
};

const styles = StyleSheet.create({
  toastContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginHorizontal: 16,
    marginTop: StatusBar.currentHeight || 44,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    minWidth: 300,
    maxWidth: '90%',
  },
  successContainer: {
    backgroundColor: '#052614',
    borderWidth: 1,
    borderColor: '#22c55e',
  },
  errorContainer: {
    backgroundColor: '#290F14',
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  infoContainer: {
    backgroundColor: '#0E1F3D',
    borderWidth: 1,
    borderColor: '#3b82f6',
  },
  warningContainer: {
    backgroundColor: '#2A1F0E',
    borderWidth: 1,
    borderColor: '#f59e0b',
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  successIcon: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#22c55e',
  },
  errorIconBg: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
  },
  errorIcon: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ef4444',
  },
  infoIconBg: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
  },
  infoIcon: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#3b82f6',
  },
  warningIconBg: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
  },
  warningIcon: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#f59e0b',
  },
  contentContainer: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 2,
  },
  message: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.7)',
    lineHeight: 18,
  },
  closeIcon: {
    fontSize: 24,
    color: 'rgba(255, 255, 255, 0.5)',
    marginLeft: 8,
    padding: 4,
  },
});

export const showToast = {
  success: (title, message) => {
    Toast.show({
      type: 'success',
      text1: title,
      text2: message,
      visibilityTime: 3000,
      autoHide: true,
      topOffset: 50,
    });
  },
  
  error: (title, message) => {
    Toast.show({
      type: 'error',
      text1: title,
      text2: message,
      visibilityTime: 4000,
      autoHide: true,
      topOffset: 50,
    });
  },
  
  info: (title, message) => {
    Toast.show({
      type: 'info',
      text1: title,
      text2: message,
      visibilityTime: 3000,
      autoHide: true,
      topOffset: 50,
    });
  },
  
  warning: (title, message) => {
    Toast.show({
      type: 'warning',
      text1: title,
      text2: message,
      visibilityTime: 3500,
      autoHide: true,
      topOffset: 50,
    });
  },
};

export default Toast;