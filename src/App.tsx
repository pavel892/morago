import { createBrowserRouter, createRoutesFromElements, Outlet, Route, RouterProvider } from 'react-router-dom';
import './App.css';
import Home from './pages/home';
import Login from './pages/login';
import Dashboard from './pages/admin/dashboard';
import ProtectedRoute from './components/ProtectedRoute';
import ProtectedRouteUserTranslator from './components/ProtectedRouteUserTranslator';

import AdminLayout from "./pages/admin/AdminLayout";
import CompleteProfile from './pages/translator/completeProfile';
import RegisterUser from './pages/user/registerUser';
import RegisterTranslator from './pages/translator/registerTranslator';
import RecoveryPassword from './pages/recoveryPassword';
import VerificationPage from './pages/verificationPage';
import { AdminRoute } from './components/AdminRoute';
import PasswordConfirmPage from './pages/passwordConfirmPage';
import RootLayout from './layouts/RootLayout';
import ChooseTranslator from './pages/user/chooseTranslator';
import NotificationsPage from './pages/notificationsPage';
import UserHomePage from './pages/user/userHomePage';
import TranslatorHomePage from './pages/translator/translatorHomePage';
import CategorySelection from './pages/user/categorySelection';
import WithdrawRequestsPage from './pages/admin/WithdrawRequestsPage';

import AdminLogin from './pages/admin/adminLogin';
import AdminRequestPass from './pages/admin/adminRequestPass';
import AdminResetPassword from './pages/admin/adminResetPassword';
import TranslatorListPage from '../src/pages/TranslatorListPage';
import UsersListPage from './pages/UsersListPage';
import ChargePage from './pages/ChargePage';
import CallHistoryPage from './pages/CallHistoryPage';
import DepositHistoryPage from './pages/DepositHistoryPage';
import EditUserPage from './pages/EditUserPage';
import AddThemePage from './pages/AddThemePage';
import ThemesPage from './pages/ThemesPage';
import CategoriesPage from './pages/CategoriesPage';
import EditCategoryPage from './pages/EditCategoryPage';
import TranslatorEditProfile from './pages/translator/TranslatorEditProfile';

import ScreenStylesHandler from './components/ScreenStylesHandler';


import UserCalls from './pages/user/userCalls';
import UserProfile from './pages/user/userProfile';
import UserEditProfilePage from './pages/user/userEditProfilePage';
import UserChangePasswordPage from './pages/user/userChangePasswordPage';
import UserBalancePage from './pages/user/userBalancePage';
import UserBalanceHomepage from './pages/user/userBalanceHomepage';

import TranslatorCalls from './pages/translator/translatorCalls';
import TranslatorBalancePage from './pages/translator/translatorBalancePage';
import TranslatorProfile from './pages/translator/translatorProfile';
import TranslatorBalanceHomepage from './pages/translator/translatorBalanceHomepage';
import ChangePasswordPage from './pages/translator/ChangePasswordPage';
import TranslatorLogin from './pages/login';

function Layout() {
  return (
    <>
      <ScreenStylesHandler />
      <Outlet />
    </>
  );
}

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/" element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="login" element={<Login />} />
      <Route path="register-translator" element={<RegisterTranslator />} />
      <Route path="complete-profile" element={<CompleteProfile />} />
      {/* --- Админ логин и восстановление --- */}
      <Route path="admin/login" element={<AdminLogin />} />
      <Route path="admin/request-pass" element={<AdminRequestPass />} />
      <Route path="admin/reset-password" element={<AdminResetPassword />} />
      <Route path="/admin/categories" element={<CategoriesPage />} />
      <Route path="/admin/categories/new" element={<EditCategoryPage />} /> {/* Add */}
      <Route path="/admin/categories/:id/edit" element={<EditCategoryPage />} /> {/* Edit */}
      {/* --- 🔒 Защищённые админские страницы --- */}
      <Route
        path="admin/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="admin/translatorList"
        element={
          <ProtectedRoute>
            <TranslatorListPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="admin/users"
        element={
          <ProtectedRoute>
            <UsersListPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="admin/users/charge"
        element={
          <ProtectedRoute>
            <ChargePage />
          </ProtectedRoute>
        }
      />
      <Route path="/admin/users/call-history/:id" element={<CallHistoryPage />} />
      <Route path="/admin/deposit-history/:id" element={<DepositHistoryPage />} />

      {/* ✅ Новый маршрут для Themes */}
      <Route
        path="admin/themes"
        element={
          <ProtectedRoute>
            <ThemesPage />
          </ProtectedRoute>
        }
      />
      <Route path="register-user" element={<RegisterUser />} />
      <Route element={<RootLayout />}>
        <Route path="user-home-page">
          <Route
            index
            element={
              <ProtectedRouteUserTranslator allowedRoles="ROLE_USER">
                <UserHomePage />
              </ProtectedRouteUserTranslator>
            }
          />
          <Route path="choose-topic" element={<CategorySelection />} />
          <Route path="choose-translator" element={<ChooseTranslator />} />
          <Route path="user-balance-home-page" element={<UserBalanceHomepage />} />
        </Route>

        <Route
          path="user-calls"
          element={
            <ProtectedRouteUserTranslator allowedRoles="ROLE_USER">
              <UserCalls />
            </ProtectedRouteUserTranslator>
          }
        />

        <Route
          path="user-profile"
          element={
            <ProtectedRouteUserTranslator allowedRoles="ROLE_USER">
              <UserProfile />
            </ProtectedRouteUserTranslator>
          }
        />

        <Route path="change-password" element={<ChangePasswordPage />} />

        <Route path="/translator/login" element={<TranslatorLogin />} />

        <Route path="/admin" element={<AdminLayout />}></Route>

        <Route
  path="/admin/call-history"
  element={
    <AdminRoute>
      <CallHistoryPage />
    </AdminRoute>
  }
/>

<Route
  path="/admin/deposit-history"
  element={
    <AdminRoute>
      <DepositHistoryPage />
    </AdminRoute>
  }
/>

<Route
  path="translator-profile/edit"
  element={
    <ProtectedRouteUserTranslator allowedRoles="ROLE_TRANSLATOR">
      <TranslatorEditProfile />
    </ProtectedRouteUserTranslator>
  }
/>

<Route
  path="/admin/users/:id/edit"
  element={<EditUserPage />}
/>

<Route
  path="/admin/withdrawals"
  element={<WithdrawRequestsPage />}
/>


        <Route path="translator-home-page">
          <Route
            index
            element={
              <ProtectedRouteUserTranslator allowedRoles="ROLE_TRANSLATOR">
                <TranslatorHomePage />
              </ProtectedRouteUserTranslator>
            }
          />
          <Route path="translator-balance-home-page" element={<TranslatorBalanceHomepage />} />
        </Route>

        <Route
          path="translator-calls"
          element={
            <ProtectedRouteUserTranslator allowedRoles="ROLE_TRANSLATOR">
              <TranslatorCalls />
            </ProtectedRouteUserTranslator>
          }
        />

        <Route
          path="translator-profile"
          element={
            <ProtectedRouteUserTranslator allowedRoles="ROLE_TRANSLATOR">
              <TranslatorProfile />
            </ProtectedRouteUserTranslator>
          }
        />
      </Route>
      <Route path="user-edit-profile-page" element={<UserEditProfilePage />} />
      <Route path="user-change-password-page" element={<UserChangePasswordPage />} />
      <Route path="user-balance-page" element={<UserBalancePage />} />
      <Route path="translator-balance-page" element={<TranslatorBalancePage />} />
      <Route path="notifications-page" element={<NotificationsPage />} />
      <Route
        path="admin/users/edit"
        element={
          <ProtectedRoute>
            <EditUserPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="admin/addTheme"
        element={
          <ProtectedRoute>
            <AddThemePage />
          </ProtectedRoute>
        }
      />
      {/* --- Password recovery --- */}
      <Route path="recovery-password">
        <Route index element={<RecoveryPassword />} />
        <Route path="verification" element={<VerificationPage />} />
        <Route path="password-confirm" element={<PasswordConfirmPage />} />
      </Route>
      {/* --- Если не админ --- */}
      <Route path="unauthorized" element={<h1>Нет доступа</h1>} />
      {/* --- Ошибки --- */}
      <Route path="*" element={<h1>404: Страница не найдена</h1>} />
    </Route>
  )
);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
