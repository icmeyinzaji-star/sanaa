import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { styles } from '../styles/authStyles';
import { showToast } from '../components/Toast';

export default function RegisterScreen({ navigation }) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [nameFocused, setNameFocused] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passFocused, setPassFocused] = useState(false);
  const [confirmFocused, setConfirmFocused] = useState(false);
  const { register } = useAuth();

  const shimmerAnim = useRef(new Animated.Value(-1)).current;

  useEffect(() => {
    const shimmer = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1.5,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: -0.5,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );
    shimmer.start();
    return () => shimmer.stop();
  }, [shimmerAnim]);

  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    const { email, password, confirmPassword, fullName } = formData;

    if (!email || !password || !confirmPassword || !fullName) {
      showToast.warning('Champs manquants', 'Veuillez remplir tous les champs');
      return false;
    }

    if (password !== confirmPassword) {
      showToast.error('Mot de passe différent', 'Les mots de passe ne correspondent pas');
      return false;
    }

    if (password.length < 8) {
      showToast.warning('Mot de passe faible', 'Le mot de passe doit contenir au moins 8 caractères');
      return false;
    }

    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    
    if (!hasUpperCase || !hasLowerCase || !hasNumber) {
      showToast.warning('Mot de passe faible', 'Doit contenir majuscule, minuscule et chiffre');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showToast.error('Email invalide', 'Veuillez entrer une adresse email valide');
      return false;
    }

    return true;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    const result = await register({
      email: formData.email,
      password: formData.password,
      full_name: formData.fullName,
    });
    setIsLoading(false);

    if (!result.success) {
      showToast.error('Échec de l\'inscription', result.error);
    } else if (result.requiresEmailConfirmation) {
      showToast.info('Vérifiez votre email', result.message);
      navigation.navigate('Login');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.bgGradient}>
        <View style={styles.grid} />
        <View style={styles.arcTop} />
        <View style={styles.arcTop2} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Logo Section */}
          <View style={styles.logoSection}>
            <View style={styles.logoRing}>
              <Animated.View style={[styles.logoGlow, {
                opacity: shimmerAnim.interpolate({
                  inputRange: [-0.5, 0.5, 1.5],
                  outputRange: [0.5, 1, 0.5],
                }),
                transform: [{
                  scale: shimmerAnim.interpolate({
                    inputRange: [-0.5, 0.5, 1.5],
                    outputRange: [1, 1.1, 1],
                  }),
                }],
              }]} />
              <Animated.View style={[styles.logoSpinner, {
                transform: [{
                  rotate: shimmerAnim.interpolate({
                    inputRange: [-0.5, 1.5],
                    outputRange: ['0deg', '360deg'],
                  }),
                }],
              }]}>
                <View style={styles.logoInner} />
              </Animated.View>
              <View style={styles.logoIconWrap}>
                <View style={styles.logoIconBg}>
                  <Ionicons name="musical-notes" size={28} color="#ed4787" />
                </View>
              </View>
            </View>
            <Text style={styles.appName}>Sanaa</Text>
            <Text style={styles.appTagline}>La musique africaine, sans frontières</Text>
          </View>

          {/* Social Login */}
          <Text style={styles.sectionLabel}>Inscription rapide</Text>
          <View style={styles.socialRow}>
            <TouchableOpacity style={styles.socialBtn}>
              <Ionicons name="logo-google" size={18} color="#4285F4" />
              <Text style={styles.socialBtnText}>Google</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.socialBtn}>
              <Ionicons name="logo-apple" size={18} color="#fff" />
              <Text style={styles.socialBtnText}>Apple</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.socialBtn}>
              <Ionicons name="logo-facebook" size={18} color="#1877F2" />
              <Text style={styles.socialBtnText}>Facebook</Text>
            </TouchableOpacity>
          </View>

          {/* OR Separator */}
          <View style={styles.orRow}>
            <View style={styles.orLine} />
            <Text style={styles.orText}>OU</Text>
            <View style={styles.orLine} />
          </View>

          {/* Form */}
          <View style={styles.form}>
            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>Nom complet</Text>
              <View style={[styles.inputContainer, nameFocused && styles.inputContainerFocused]}>
                <View style={[styles.inputLeftAccent, nameFocused && styles.inputLeftAccentActive]} />
                <View style={styles.inputIcon}>
                  <Ionicons 
                    name="person-outline" 
                    size={18} 
                    color={nameFocused ? '#ed4787' : 'rgba(255,255,255,0.3)'} 
                  />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Votre nom complet"
                  placeholderTextColor="rgba(255,255,255,0.28)"
                  value={formData.fullName}
                  onChangeText={(value) => updateFormData('fullName', value)}
                  autoCapitalize="words"
                  autoCorrect={false}
                  onFocus={() => setNameFocused(true)}
                  onBlur={() => setNameFocused(false)}
                />
              </View>
            </View>

            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>Adresse email</Text>
              <View style={[styles.inputContainer, emailFocused && styles.inputContainerFocused]}>
                <View style={[styles.inputLeftAccent, emailFocused && styles.inputLeftAccentActive]} />
                <View style={styles.inputIcon}>
                  <Ionicons 
                    name="mail-outline" 
                    size={18} 
                    color={emailFocused ? '#ed4787' : 'rgba(255,255,255,0.3)'} 
                  />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="vous@exemple.com"
                  placeholderTextColor="rgba(255,255,255,0.28)"
                  value={formData.email}
                  onChangeText={(value) => updateFormData('email', value)}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  onFocus={() => setEmailFocused(true)}
                  onBlur={() => setEmailFocused(false)}
                />
              </View>
            </View>

            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>Mot de passe</Text>
              <View style={[styles.inputContainer, passFocused && styles.inputContainerFocused]}>
                <View style={[styles.inputLeftAccent, passFocused && styles.inputLeftAccentActive]} />
                <View style={styles.inputIcon}>
                  <Ionicons 
                    name="lock-closed-outline" 
                    size={18} 
                    color={passFocused ? '#ed4787' : 'rgba(255,255,255,0.3)'} 
                  />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="••••••••••"
                  placeholderTextColor="rgba(255,255,255,0.28)"
                  value={formData.password}
                  onChangeText={(value) => updateFormData('password', value)}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  onFocus={() => setPassFocused(true)}
                  onBlur={() => setPassFocused(false)}
                />
                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color="rgba(255,255,255,0.3)"
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>Confirmer le mot de passe</Text>
              <View style={[styles.inputContainer, confirmFocused && styles.inputContainerFocused]}>
                <View style={[styles.inputLeftAccent, confirmFocused && styles.inputLeftAccentActive]} />
                <View style={styles.inputIcon}>
                  <Ionicons 
                    name="lock-closed-outline" 
                    size={18} 
                    color={confirmFocused ? '#ed4787' : 'rgba(255,255,255,0.3)'} 
                  />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="••••••••••"
                  placeholderTextColor="rgba(255,255,255,0.28)"
                  value={formData.confirmPassword}
                  onChangeText={(value) => updateFormData('confirmPassword', value)}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  onFocus={() => setConfirmFocused(true)}
                  onBlur={() => setConfirmFocused(false)}
                />
                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  <Ionicons
                    name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color="rgba(255,255,255,0.3)"
                  />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity 
              style={[styles.primaryButton, isLoading && styles.primaryButtonActive]} 
              onPress={handleRegister} 
              disabled={isLoading}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={['#ed4787', '#6865f1']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
              <Animated.View style={[styles.shimmer, {
                transform: [{ translateX: shimmerAnim.interpolate({
                  inputRange: [-0.5, 1.5],
                  outputRange: [-200, 400],
                }) }],
              }]} />
              <View style={styles.btnContent}>
                {!isLoading && <Ionicons name="person-add" size={18} color="#fff" />}
                <Text style={styles.primaryButtonText}>
                  {isLoading ? 'Création en cours...' : 'Créer un compte'}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Déjà un compte ? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.footerLink}>Se connecter</Text>
            </TouchableOpacity>
          </View>

          {/* Terms */}
          <View style={styles.terms}>
            <Text style={styles.termsText}>
              En vous inscrivant, vous acceptez nos{'\n'}
              <Text style={styles.termsLink}>Conditions d'utilisation</Text> · <Text style={styles.termsLink}>Politique de confidentialité</Text>
            </Text>
          </View>

          {/* Africa Badge */}
          <View style={styles.africaBadge}>
            <View style={styles.badgeLine} />
            <View style={styles.badgeContent}>
              <View style={styles.badgeDot} />
              <Text style={styles.badgeText}>Made for Africa 🌍</Text>
            </View>
            <View style={styles.badgeLine} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}