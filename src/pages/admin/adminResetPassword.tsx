
import React from 'react';
import AdminAuthLayout from '../../components/AdminAuthLayout';

export default function AdminResetPassword() {
  return (
    <AdminAuthLayout title="Password">
      <input className="admin-auth__field" type="password" placeholder="Password" />
      <input className="admin-auth__field" type="password" placeholder="Repeat Password" />
      <button className="admin-auth__btn">Save</button>
      <a className="admin-auth__link" href="/admin/login">Back</a>
    </AdminAuthLayout>
  );
}
