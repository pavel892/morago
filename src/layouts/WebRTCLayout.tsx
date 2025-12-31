// import { Navigate, Outlet } from 'react-router-dom';
// import { useAuth } from '../context/Auth/useAuth';
// import { StompProvider } from '../context/Stomp/StompProvider';
// import { WebRTCProvider } from '../context/WebRTC/WebRTCProvider';

// export default function WebRTCLayout() {
//   const { token } = useAuth();

//   if (!token) {
//     return <Navigate to="/login" replace />;
//   }

//   return (
//     <StompProvider token={token}>
//       <WebRTCProvider>
//         <Outlet />
//       </WebRTCProvider>
//     </StompProvider>
//   );
// }
