import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Dropdown } from 'react-native-element-dropdown';
import { Screen } from '@/app/components/templates';
import { Text } from '@/app/components/atoms';
import { TextInput } from '@/app/components/atoms';
import { Button } from '@/app/components/atoms/Button';
import { useBranding } from '@/app/hooks/useBranding';
import { useCreateRecommendationMutation } from '@/app/services/recommendationsApi';
import { DIAL_CODES } from '@/app/utils/dialCodes';
import { HomeStackParams } from './HomeStack';

type ContactMethod = 'email' | 'phone';

type Props = NativeStackScreenProps<HomeStackParams, 'RecommendProfessional'>;

export const RecommendScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const { colors } = useBranding();

  const [name, setName] = useState('');
  const [nameError, setNameError] = useState('');
  const [contactMethod, setContactMethod] = useState<ContactMethod>('email');
  const [email, setEmail] = useState('');
  const [dialCode, setDialCode] = useState('+502');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [serviceDescription, setServiceDescription] = useState('');
  const [contactError, setContactError] = useState('');

  const [createRecommendation, { isLoading }] =
    useCreateRecommendationMutation();

  const validate = (): boolean => {
    let valid = true;

    if (!name.trim()) {
      setNameError(
        t('recommend.errors.nameRequired', 'Name is required'),
      );
      valid = false;
    } else {
      setNameError('');
    }

    const hasContact =
      contactMethod === 'email'
        ? email.trim().length > 0
        : phoneNumber.trim().length > 0;

    if (!hasContact) {
      setContactError(
        t(
          'recommend.errors.contactRequired',
          'Please provide an email or phone number',
        ),
      );
      valid = false;
    } else {
      setContactError('');
    }

    return valid;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    const payload: {
      name: string;
      email?: string;
      phone?: string;
      serviceDescription?: string;
    } = { name: name.trim() };

    if (contactMethod === 'email') {
      payload.email = email.trim();
    } else {
      payload.phone = `${dialCode}${phoneNumber.trim()}`;
    }

    if (serviceDescription.trim()) {
      payload.serviceDescription = serviceDescription.trim();
    }

    try {
      await createRecommendation(payload).unwrap();
      Alert.alert(
        t('recommend.success.title', 'Recommendation Sent'),
        t(
          'recommend.success.message',
          'Thank you! We will reach out to this professional.',
        ),
        [
          {
            text: t('common.ok', 'OK'),
            onPress: () => navigation.goBack(),
          },
        ],
      );
    } catch (error: any) {
      const msg =
        error?.data?.errors?.[0] ||
        error?.data?.message ||
        t('recommend.errors.general', 'Something went wrong. Please try again.');
      Alert.alert(t('common.error', 'Error'), msg);
    }
  };

  return (
    <Screen
      statusBarProps={{
        showBackButton: true,
        title: (
          <Text variant="title" size="medium" style={{ fontWeight: '600' }}>
            {t('recommend.title', 'Recommend a Professional')}
          </Text>
        ),
      }}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Name field */}
        <Text variant="body" size="small" style={styles.label}>
          {t('recommend.fields.name', 'Full Name')}
          <Text variant="body" size="small" style={{ color: colors.error }}>
            {' *'}
          </Text>
        </Text>
        <TextInput
          placeholder={t('recommend.placeholders.name', 'e.g. Juan Perez')}
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (nameError) setNameError('');
          }}
          variant="underlined"
          autoCapitalize="words"
          errorMsg={nameError}
        />

        {/* Email / Phone toggle */}
        <Text variant="body" size="small" style={[styles.label, { marginTop: 8 }]}>
          {t('recommend.fields.contact', 'Contact Information')}
          <Text variant="body" size="small" style={{ color: colors.error }}>
            {' *'}
          </Text>
        </Text>
        <View
          style={[
            styles.toggle,
            { borderColor: colors.secondaryContainer },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.toggleTab,
              contactMethod === 'email' && {
                backgroundColor: colors.primary,
              },
            ]}
            onPress={() => {
              setContactMethod('email');
              setContactError('');
            }}
          >
            <Text
              variant="body"
              size="medium"
              style={{
                color:
                  contactMethod === 'email'
                    ? colors.onPrimary
                    : colors.textSecondary,
              }}
            >
              {t('auth.register.email_toggle', 'Email')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleTab,
              contactMethod === 'phone' && {
                backgroundColor: colors.primary,
              },
            ]}
            onPress={() => {
              setContactMethod('phone');
              setContactError('');
            }}
          >
            <Text
              variant="body"
              size="medium"
              style={{
                color:
                  contactMethod === 'phone'
                    ? colors.onPrimary
                    : colors.textSecondary,
              }}
            >
              {t('auth.register.phone_toggle', 'Phone')}
            </Text>
          </TouchableOpacity>
        </View>

        {contactMethod === 'email' ? (
          <TextInput
            placeholder={t('auth.register.email', 'Email')}
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (contactError) setContactError('');
            }}
            variant="underlined"
            keyboardType="email-address"
            autoCapitalize="none"
            errorMsg={contactError}
          />
        ) : (
          <View style={styles.phoneRow}>
            <View style={styles.dialCodePicker}>
              <Dropdown
                data={DIAL_CODES}
                labelField="label"
                valueField="value"
                value={dialCode}
                onChange={(item) => setDialCode(item.value)}
                placeholder={t('auth.register.dial_code', 'Code')}
                style={[
                  styles.dropdown,
                  { borderBottomColor: colors.secondary ?? '#79747E' },
                ]}
                selectedTextStyle={{ fontSize: 13 }}
                containerStyle={{ width: 250 }}
              />
            </View>
            <View style={{ flex: 1 }}>
              <TextInput
                placeholder={t('auth.register.phone', 'Phone number')}
                value={phoneNumber}
                onChangeText={(text) => {
                  setPhoneNumber(text);
                  if (contactError) setContactError('');
                }}
                variant="underlined"
                keyboardType="phone-pad"
                errorMsg={contactError}
              />
            </View>
          </View>
        )}

        {/* Service description */}
        <Text variant="body" size="small" style={[styles.label, { marginTop: 8 }]}>
          {t('recommend.fields.serviceDescription', 'What services do they offer?')}
        </Text>
        <TextInput
          placeholder={t(
            'recommend.placeholders.serviceDescription',
            'e.g. Plumber with 10 years of experience',
          )}
          value={serviceDescription}
          onChangeText={setServiceDescription}
          variant="underlined"
          multiline
          numberOfLines={3}
          style={{ minHeight: 72 }}
        />

        <Button
          variant="filled"
          title={t('recommend.submit', 'Send Recommendation')}
          onPress={handleSubmit}
          isLoading={isLoading}
          style={{ marginTop: 32 }}
        />
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  label: {
    marginBottom: 4,
    fontWeight: '500',
  },
  toggle: {
    flexDirection: 'row',
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 16,
  },
  toggleTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 4,
  },
  dialCodePicker: {
    width: 120,
    paddingTop: 4,
  },
  dropdown: {
    borderBottomWidth: 1,
    paddingVertical: 8,
  },
});
