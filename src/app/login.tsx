import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { DEMO_PASSWORD, DEMO_USERNAME, useAuth } from '@/auth';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  // On success the protected-route guard flips and navigates to the todo list.
  const submit = () => {
    if (!signIn(username, password)) setError('Invalid username or password');
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.card}>
        <View style={styles.brand}>
          <View style={styles.brandMark}>
            <Text style={styles.brandCheck}>✓</Text>
          </View>
          <Text style={styles.brandName}>daylist</Text>
        </View>
        <Text style={styles.eyebrow}>A FRESH START</Text>
        <Text style={styles.title}>
          Make room for{'\n'}
          <Text style={styles.titleAccent}>what matters.</Text>
        </Text>
        <Text style={styles.subtitle}>Sign in to get a little more focused.</Text>

        <TextInput
          value={username}
          onChangeText={(v) => {
            setUsername(v);
            setError(null);
          }}
          placeholder="Username"
          placeholderTextColor="#a0a49e"
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.input}
          testID="username"
        />
        <TextInput
          value={password}
          onChangeText={(v) => {
            setPassword(v);
            setError(null);
          }}
          placeholder="Password"
          placeholderTextColor="#a0a49e"
          secureTextEntry
          onSubmitEditing={submit}
          style={styles.input}
          testID="password"
        />

        {error && <Text style={styles.error}>{error}</Text>}

        <Pressable accessibilityRole="button" onPress={submit} style={styles.button}>
          <Text style={styles.buttonText}>Sign in</Text>
        </Pressable>

        <Text style={styles.hint}>
          Demo: {DEMO_USERNAME} / {DEMO_PASSWORD}
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#f5f4f0' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 28,
    gap: 12,
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: 'rgba(43, 61, 43, 0.06)',
    shadowColor: '#30392b',
    shadowOpacity: 0.07,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 12 },
    elevation: 2,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 9 },
  brandMark: {
    width: 27,
    height: 27,
    borderRadius: 9,
    backgroundColor: '#355b43',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandCheck: { color: '#fff', fontSize: 17, fontWeight: '700' },
  brandName: { color: '#27392c', fontSize: 19, fontWeight: '800', letterSpacing: -0.8 },
  eyebrow: { color: '#718574', fontSize: 10, fontWeight: '700', letterSpacing: 1.5 },
  title: { fontSize: 31, fontWeight: '700', color: '#202820', letterSpacing: -1.3, lineHeight: 38 },
  titleAccent: { color: '#355b43' },
  subtitle: { color: '#898f87', marginBottom: 8, fontSize: 13 },
  input: {
    borderWidth: 1,
    borderColor: '#e8ebe5',
    borderRadius: 9,
    padding: 12,
    fontSize: 14,
    color: '#202820',
    backgroundColor: '#fcfcfa',
  },
  error: { color: '#a34d48', fontSize: 12 },
  button: {
    backgroundColor: '#355b43',
    borderRadius: 9,
    padding: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  hint: { color: '#9a9f98', fontSize: 11, textAlign: 'center', marginTop: 4 },
});
