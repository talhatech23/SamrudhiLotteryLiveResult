import React, {useState} from 'react';
import {StyleSheet, Text, TextInput} from 'react-native';
import {AppButton, Card, ScreenLayout} from '../components';
import {useLanguage} from '../context/LanguageContext';
import {createChatAccount} from '../services/chatService';
import {colors, font, radius, space} from '../utils/theme';

export default function CreateAccountScreen({navigation}) {
  const {t} = useLanguage ();
  const [username, setUsername] = useState ('');
  const [email, setEmail] = useState ('');
  const [number, setNumber] = useState ('');
  const [password, setPassword] = useState ('');
  const [confirmPassword, setConfirmPassword] = useState ('');
  const [loading, setLoading] = useState (false);
  const [error, setError] = useState ('');

  const onCreate = async () => {
    setError ('');
    if (password !== confirmPassword) {
      setError (t ('chat.passwordMismatch'));
      return;
    }

    setLoading (true);
    try {
      await createChatAccount ({username, email, number, password});
      navigation.navigate ('Tabs', {screen: 'Chat'});
    } catch (err) {
      setError (err.message || t ('chat.createFailed'));
    } finally {
      setLoading (false);
    }
  };

  return (
    <ScreenLayout
      title={t ('chat.createAccount')}
      subtitle={t ('chat.createSubtitle')}
      onBack={() => navigation.goBack ()}
      adPlacement="native"
    >
      <Card>
        <Text style={s.label}>{t ('chat.username')}</Text>
        <TextInput
          value={username}
          onChangeText={setUsername}
          placeholder={t ('chat.usernamePlaceholder')}
          placeholderTextColor={colors.placeholder}
          autoCapitalize="none"
          style={s.input}
        />

        <Text style={s.label}>{t ('chat.email')}</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder={t ('chat.emailPlaceholder')}
          placeholderTextColor={colors.placeholder}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          style={s.input}
        />

        <Text style={s.label}>{t ('chat.number')}</Text>
        <TextInput
          value={number}
          onChangeText={setNumber}
          placeholder={t ('chat.numberPlaceholder')}
          placeholderTextColor={colors.placeholder}
          keyboardType="phone-pad"
          style={s.input}
        />

        <Text style={s.label}>{t ('chat.password')}</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder={t ('chat.passwordPlaceholder')}
          placeholderTextColor={colors.placeholder}
          secureTextEntry
          style={s.input}
        />

        <Text style={s.label}>{t ('chat.confirmPassword')}</Text>
        <TextInput
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder={t ('chat.confirmPassword')}
          placeholderTextColor={colors.placeholder}
          secureTextEntry
          style={s.input}
        />

        {!!error && <Text style={s.error}>{error}</Text>}

        <AppButton
          label={loading ? t ('chat.creating') : t ('chat.createAccount')}
          icon="user-plus"
          disabled={loading}
          onPress={onCreate}
        />
      </Card>
    </ScreenLayout>
  );
}

const s = StyleSheet.create ({
  label: {
    fontFamily: font.semibold,
    fontSize: 12.5,
    color: colors.muted,
    marginBottom: 6,
  },
  input: {
    minHeight: 48,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    marginBottom: space.md,
    fontFamily: font.medium,
    fontSize: 14.5,
    color: colors.text,
    backgroundColor: colors.cardAlt,
  },
  error: {
    fontFamily: font.medium,
    fontSize: 13,
    color: colors.red,
    marginBottom: space.md,
  },
});
