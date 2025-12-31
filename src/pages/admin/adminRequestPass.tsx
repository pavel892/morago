
import React from 'react';
import AdminAuthLayout from '../../components/AdminAuthLayout';

export default function AdminRequestPass() {
  return (
    <AdminAuthLayout title="Request pass">
      <input className="admin-auth__field" type="email" placeholder="Email" />
      <button className="admin-auth__btn">Send link</button>
      <a className="admin-auth__link" href="/admin/login">Back</a>
    </AdminAuthLayout>
  );
}
