import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import enLogin from './locales/En/login.json';
import ruLogin from './locales/Ru/login.json';
import enOnboarding from './locales/En/onboarding.json';
import ruOnboarding from './locales/Ru/onboarding.json';
import enRecoveryPassword from './locales/En/recoveryPassword.json';
import ruRecoveryPassword from './locales/Ru/recoveryPassword.json';
import enFooterNavigation from './locales/En/footerNavigation.json';
import ruFooterNavigation from './locales/Ru/footerNavigation.json';

import enUserRegistration from './locales/En/user/userRegistration.json';
import ruUserRegistration from './locales/Ru/user/userRegistration.json';
import enUserHomepage from './locales/En/user/userHomepage.json';
import ruUserHomepage from './locales/Ru/user/userHomepage.json';
import enUserTopicsPage from './locales/En/user/userTopicsPage.json';
import ruUserTopicsPage from './locales/Ru/user/userTopicsPage.json';
import enUserBalancePage from './locales/En/user/userBalancePage.json';
import ruUserBalancePage from './locales/Ru/user/userBalancePage.json';
import enUserCalls from './locales/En/user/userCalls.json';
import ruUserCalls from './locales/Ru/user/userCalls.json';
import enUserProfile from './locales/En/user/userProfile.json';
import ruUserProfile from './locales/Ru/user/userProfile.json';

import enTranslatorRegistration from './locales/En/translator/translatorRegistration.json';
import ruTranslatorRegistration from './locales/Ru/translator/translatorRegistration.json';
import enTranslatorHomepage from './locales/En/translator/translatorHomepage.json';
import ruTranslatorHomepage from './locales/Ru/translator/translatorHomepage.json';
import enTranslatorBalancePage from './locales/En/translator/translatorBalancePage.json';
import ruTranslatorBalancePage from './locales/Ru/translator/translatorBalancePage.json';
import enTranslatorCalls from './locales/En/translator/translatorCalls.json';
import ruTranslatorCalls from './locales/Ru/translator/translatorCalls.json';

i18next
  .use(initReactI18next)
  .use(LanguageDetector)
  .init({
    fallbackLng: 'en',
    resources: {
      en: {
        login: enLogin,
        onboarding: enOnboarding,
        recoveryPassword: enRecoveryPassword,
        userRegistration: enUserRegistration,
        userHomepage: enUserHomepage,
        footerNavigation: enFooterNavigation,
        translatorRegistration: enTranslatorRegistration,
        userTopicsPage: enUserTopicsPage,
        userBalancePage: enUserBalancePage,
        userCalls: enUserCalls,
        userProfile: enUserProfile,
        translatorHomepage: enTranslatorHomepage,
        translatorBalancePage: enTranslatorBalancePage,
        translatorCalls: enTranslatorCalls,
      },
      ru: {
        login: ruLogin,
        onboarding: ruOnboarding,
        recoveryPassword: ruRecoveryPassword,
        userRegistration: ruUserRegistration,
        userHomepage: ruUserHomepage,
        footerNavigation: ruFooterNavigation,
        translatorRegistration: ruTranslatorRegistration,
        userTopicsPage: ruUserTopicsPage,
        userBalancePage: ruUserBalancePage,
        userCalls: ruUserCalls,
        userProfile: ruUserProfile,
        translatorHomepage: ruTranslatorHomepage,
        translatorBalancePage: ruTranslatorBalancePage,
        translatorCalls: ruTranslatorCalls,
      },
    },
    ns: [
      'login',
      'onboarding',
      'recoveryPassword',
      'userRegistration',
      'userHomepage',
      'footerNavigation',
      'translatorRegistration',
      'userTopicsPage',
      'userBalancePage',
      'userCalls',
      'userProfile',
      'translatorHomepage',
      'translatorBalancePage',
      'translatorCalls',
    ],
  });

export default i18next;
