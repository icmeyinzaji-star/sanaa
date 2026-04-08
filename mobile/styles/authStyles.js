import { StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#05050e',
  },
  bgGradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#07070f',
    overflow: 'hidden',
  },
  grid: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    opacity: 0.3,
  },
  arcTop: {
    position: 'absolute',
    width: 600,
    height: 600,
    borderRadius: 300,
    borderWidth: 1,
    borderColor: 'rgba(237,71,135,0.1)',
    top: -320,
    left: '50%',
    marginLeft: -300,
  },
  arcTop2: {
    position: 'absolute',
    width: 480,
    height: 480,
    borderRadius: 240,
    borderWidth: 1,
    borderColor: 'rgba(104,101,241,0.08)',
    top: -260,
    left: '50%',
    marginLeft: -240,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 28,
    paddingTop: 40,
    paddingBottom: 40,
  },
  
  // Logo Section
  logoSection: {
    alignItems: 'center',
    marginBottom: 36,
    paddingTop: 20,
  },
  logoRing: {
    position: 'relative',
    width: 90,
    height: 90,
    marginBottom: 20,
  },
  logoSpinner: {
    position: 'absolute',
    inset: 0,
    borderRadius: 45,
    padding: 3,
    borderWidth: 1,
    borderColor: 'rgba(237,71,135,0.3)',
  },
  logoInner: {
    width: '100%',
    height: '100%',
    borderRadius: 45,
    backgroundColor: '#0d0d1e',
  },
  logoIconWrap: {
    position: 'absolute',
    inset: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  logoIconBg: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(237,71,135,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoGlow: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'transparent',
    top: '50%',
    left: '50%',
    marginLeft: -60,
    marginTop: -60,
  },
  logoSpinner: {
    position: 'absolute',
    inset: 0,
    borderRadius: 45,
    padding: 3,
    borderWidth: 1,
    borderColor: 'rgba(237,71,135,0.3)',
  },
  appName: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -1,
    marginBottom: 8,
    color: '#ed4787',
    textShadowColor: '#6865f1',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  appTagline: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.35)',
    letterSpacing: 0.3,
  },

  // Section Label
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    color: 'rgba(255,255,255,0.25)',
    textTransform: 'uppercase',
    textAlign: 'center',
    marginBottom: 20,
  },

  // Social Buttons
  socialRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  socialBtn: {
    flex: 1,
    height: 50,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  socialBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.75)',
  },

  // OR Separator
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 22,
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  orText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.22)',
    letterSpacing: 1,
  },

  // Form
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: 'rgba(255,255,255,0.35)',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  fieldWrap: {
    display: 'flex',
    flexDirection: 'column',
  },

  // Input Container
  inputContainer: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    height: 54,
    overflow: 'hidden',
  },
  inputContainerFocused: {
    borderColor: 'rgba(237,71,135,0.5)',
    backgroundColor: 'rgba(237,71,135,0.04)',
  },
  inputLeftAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    backgroundColor: '#ed4787',
    borderRadius: 3,
    opacity: 0,
  },
  inputLeftAccentActive: {
    opacity: 1,
  },
  inputIcon: {
    paddingHorizontal: 14,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  inputIconActive: {
    color: '#ed4787',
  },
  input: {
    flex: 1,
    backgroundColor: 'transparent',
    borderWidth: 0,
    outlineWidth: 0,
    fontSize: 15,
    fontWeight: '500',
    color: '#ffffff',
    fontFamily: 'System',
  },
  inputPlaceholder: {
    color: 'rgba(255,255,255,0.28)',
    fontWeight: '400',
  },
  eyeBtn: {
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Forgot Password
  forgotRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: -4,
    marginBottom: 6,
  },
  forgotLink: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ed4787',
  },

  // Primary Button
  primaryButton: {
    position: 'relative',
    height: 56,
    borderRadius: 18,
    backgroundColor: '#ed4787',
    borderWidth: 0,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
    overflow: 'hidden',
    shadowColor: '#ed4787',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 32,
    elevation: 8,
  },
  primaryButtonActive: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    zIndex: 1,
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 80,
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.15)',
    zIndex: 0,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.3,
  },

  // Footer
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    gap: 4,
  },
  footerText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.35)',
    fontWeight: '500',
  },
  footerLink: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ed4787',
  },

  // Terms
  terms: {
    textAlign: 'center',
    marginTop: 20,
  },
  termsText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.2)',
    lineHeight: 17,
  },
  termsLink: {
    color: 'rgba(255,255,255,0.38)',
    textDecorationLine: 'none',
  },

  // Africa Badge
  africaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 18,
  },
  badgeLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  badgeContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ed4787',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.25)',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});