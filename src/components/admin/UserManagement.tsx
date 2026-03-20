import React, { useState, useEffect } from 'react';
import adminService from '../../services/admin.service';
import type { User } from '../../types/auth.types';
import { cn } from '../../utils/cn';

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filters, setFilters] = useState({
    userType: '',
    active: '',
    page: 0,
    size: 10
  });
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});

  const [staffForm, setStaffForm] = useState({
    username: '',
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phone: '',
    address: ''
  });

  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    userType: ''
  });

  useEffect(() => {
    loadUsers();
  }, [filters.page, filters.userType, filters.active]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError('');
      
      const apiFilters: {
        userType?: string;
        active?: boolean;
        page?: number;
        size?: number;
      } = {
        page: filters.page,
        size: filters.size
      };
      
      if (filters.userType) {
        apiFilters.userType = filters.userType;
      }
      
      if (filters.active !== '') {
        apiFilters.active = filters.active === 'true';
      }
      
      const response = await adminService.getAllUsers(apiFilters);
      setUsers(response.content);
      setTotalPages(response.totalPages);
      setTotalElements(response.totalElements);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load users');
      console.error('Load users error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: any) => {
    setFilters({ ...filters, [key]: value, page: 0 });
  };

  const handlePageChange = (newPage: number) => {
    setFilters({ ...filters, page: newPage });
  };

  const handlePhoneChange = (value: string, formType: 'create' | 'edit') => {
    // Only allow digits and limit to 10 characters
    const cleaned = value.replace(/\D/g, '').slice(0, 10);
    
    if (formType === 'create') {
      setStaffForm({...staffForm, phone: cleaned});
      // Clear phone validation error when user types
      if (validationErrors.phone) {
        setValidationErrors(prev => ({...prev, phone: ''}));
      }
    } else {
      setEditForm({...editForm, phone: cleaned});
      if (validationErrors.phone) {
        setValidationErrors(prev => ({...prev, phone: ''}));
      }
    }
  };

  const validateCreateForm = (): boolean => {
    const errors: {[key: string]: string} = {};
    
    // Username validation
    if (!staffForm.username.trim()) {
      errors.username = 'Username is required';
    } else if (staffForm.username.length < 3) {
      errors.username = 'Username must be at least 3 characters';
    } else if (!/^[a-zA-Z0-9_]+$/.test(staffForm.username)) {
      errors.username = 'Username can only contain letters, numbers, and underscores';
    }
    
    // Email validation
    if (!staffForm.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(staffForm.email)) {
      errors.email = 'Email is invalid';
    }
    
    // Password validation
    if (!staffForm.password) {
      errors.password = 'Password is required';
    } else if (staffForm.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }
    
    // Name validation
    if (!staffForm.firstName.trim()) {
      errors.firstName = 'First name is required';
    }
    if (!staffForm.lastName.trim()) {
      errors.lastName = 'Last name is required';
    }
    
    // Phone validation
    if (!staffForm.phone) {
      errors.phone = 'Phone number is required';
    } else if (staffForm.phone.length !== 10) {
      errors.phone = 'Phone number must be exactly 10 digits';
    } else if (!/^[0-9]{10}$/.test(staffForm.phone)) {
      errors.phone = 'Phone number must contain only digits';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateEditForm = (): boolean => {
    const errors: {[key: string]: string} = {};
    
    // Name validation
    if (!editForm.firstName.trim()) {
      errors.firstName = 'First name is required';
    }
    if (!editForm.lastName.trim()) {
      errors.lastName = 'Last name is required';
    }
    
    // Phone validation (optional but must be valid if provided)
    if (editForm.phone && editForm.phone.length !== 10) {
      errors.phone = 'Phone number must be exactly 10 digits';
    } else if (editForm.phone && !/^[0-9]{10}$/.test(editForm.phone)) {
      errors.phone = 'Phone number must contain only digits';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    if (!validateCreateForm()) {
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await adminService.createStaff(staffForm);
      setSuccess('Staff user created successfully!');
      setShowCreateModal(false);
      setStaffForm({
        username: '',
        email: '',
        password: '',
        firstName: '',
        lastName: '',
        phone: '',
        address: ''
      });
      setValidationErrors({});
      loadUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      // Handle specific backend error messages
      const errorMessage = err.response?.data?.message || err.response?.data || 'Failed to create staff';
      
      if (errorMessage.includes('Username already exists')) {
        setValidationErrors(prev => ({...prev, username: 'This username is already taken'}));
      } else if (errorMessage.includes('Email already exists')) {
        setValidationErrors(prev => ({...prev, email: 'This email is already registered'}));
      } else {
        setError(errorMessage);
      }
      
      console.error('Create staff error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditClick = (user: User) => {
    setSelectedUser(user);
    setEditForm({
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone || '',
      address: user.address || '',
      userType: user.userType
    });
    setValidationErrors({});
    setShowEditModal(true);
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    // Validate form
    if (!validateEditForm()) {
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await adminService.updateUser(selectedUser.id, editForm);
      setSuccess('User updated successfully!');
      setShowEditModal(false);
      setSelectedUser(null);
      setValidationErrors({});
      loadUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update user');
      console.error('Update user error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (user: User) => {
    const action = user.active ? 'deactivate' : 'activate';
    if (!window.confirm(`Are you sure you want to ${action} ${user.firstName} ${user.lastName}?`)) {
      return;
    }

    try {
      setError('');
      await adminService.toggleUserStatus(user.id);
      setSuccess(`User ${action}d successfully!`);
      loadUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || `Failed to ${action} user`);
      console.error('Toggle status error:', err);
    }
  };

  const handleDeleteUser = async (id: number, name: string) => {
    if (!window.confirm(`Are you sure you want to delete ${name}? This action cannot be undone.`)) {
      return;
    }

    try {
      setError('');
      await adminService.deleteUser(id);
      setSuccess('User deleted successfully!');
      loadUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete user');
      console.error('Delete user error:', err);
    }
  };

  const getRoleBadgeClass = (role: string) => {
    switch (role) {
      case 'ADMIN': 
        return 'bg-red-100 text-red-800';
      case 'STAFF': 
        return 'bg-blue-100 text-blue-800';
      case 'CUSTOMER': 
        return 'bg-green-100 text-green-800';
      default: 
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading && users.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-gray-600">Loading users...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">User Management</h2>
        <button 
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center space-x-2"
          onClick={() => {
            setShowCreateModal(true);
            setValidationErrors({});
          }}
        >
          <span>+</span>
          <span>Add Staff</span>
        </button>
      </div>

      {error && (
        <div className="mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
      
      {success && (
        <div className="mb-4 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
          {success}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-6 p-4 bg-white rounded-lg shadow-sm">
        <select 
          value={filters.userType} 
          onChange={(e) => handleFilterChange('userType', e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All User Types</option>
          <option value="ADMIN">Admin</option>
          <option value="STAFF">Staff</option>
          <option value="CUSTOMER">Customer</option>
        </select>

        <select 
          value={filters.active} 
          onChange={(e) => handleFilterChange('active', e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>

        <span className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg">
          Total: {totalElements} users
        </span>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Username</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                  No users found
                </td>
              </tr>
            ) : (
              users.map(user => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.username}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {user.firstName} {user.lastName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{user.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{user.phone || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={cn(
                      "px-2 py-1 text-xs font-semibold rounded-full",
                      getRoleBadgeClass(user.userType)
                    )}>
                      {user.userType}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={cn(
                      "px-2 py-1 text-xs font-semibold rounded-full",
                      user.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    )}>
                      {user.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex space-x-2">
                      <button 
                        className="p-1 hover:bg-gray-100 rounded transition"
                        onClick={() => handleEditClick(user)} 
                        title="Edit User"
                      >
                        ✏️
                      </button>
                      <button 
                        className="p-1 hover:bg-gray-100 rounded transition"
                        onClick={() => handleToggleStatus(user)} 
                        title={user.active ? 'Deactivate' : 'Activate'}
                      >
                        {user.active ? '🔴' : '🟢'}
                      </button>
                      <button 
                        className="p-1 hover:bg-gray-100 rounded transition disabled:opacity-50"
                        onClick={() => handleDeleteUser(user.id, `${user.firstName} ${user.lastName}`)} 
                        title="Delete User"
                        disabled={user.userType === 'ADMIN'}
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center space-x-4 mt-6">
          <button 
            disabled={filters.page === 0}
            onClick={() => handlePageChange(filters.page - 1)}
            className={cn(
              "px-4 py-2 rounded-lg transition",
              filters.page === 0 
                ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            )}
          >
            Previous
          </button>
          <span className="text-gray-700">
            Page {filters.page + 1} of {totalPages}
          </span>
          <button 
            disabled={filters.page >= totalPages - 1}
            onClick={() => handlePageChange(filters.page + 1)}
            className={cn(
              "px-4 py-2 rounded-lg transition",
              filters.page >= totalPages - 1
                ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            )}
          >
            Next
          </button>
        </div>
      )}

      {/* Create Staff Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Create Staff User</h3>
              <form onSubmit={handleCreateStaff} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Username *
                  </label>
                  <input
                    type="text"
                    value={staffForm.username}
                    onChange={(e) => {
                      setStaffForm({...staffForm, username: e.target.value});
                      if (validationErrors.username) {
                        setValidationErrors(prev => ({...prev, username: ''}));
                      }
                    }}
                    required
                    minLength={3}
                    className={cn(
                      "w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500",
                      validationErrors.username ? "border-red-500" : "border-gray-300"
                    )}
                  />
                  {validationErrors.username && (
                    <p className="mt-1 text-sm text-red-600">{validationErrors.username}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={staffForm.email}
                    onChange={(e) => {
                      setStaffForm({...staffForm, email: e.target.value});
                      if (validationErrors.email) {
                        setValidationErrors(prev => ({...prev, email: ''}));
                      }
                    }}
                    required
                    className={cn(
                      "w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500",
                      validationErrors.email ? "border-red-500" : "border-gray-300"
                    )}
                  />
                  {validationErrors.email && (
                    <p className="mt-1 text-sm text-red-600">{validationErrors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Password *
                  </label>
                  <input
                    type="password"
                    value={staffForm.password}
                    onChange={(e) => {
                      setStaffForm({...staffForm, password: e.target.value});
                      if (validationErrors.password) {
                        setValidationErrors(prev => ({...prev, password: ''}));
                      }
                    }}
                    required
                    minLength={6}
                    className={cn(
                      "w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500",
                      validationErrors.password ? "border-red-500" : "border-gray-300"
                    )}
                  />
                  {validationErrors.password && (
                    <p className="mt-1 text-sm text-red-600">{validationErrors.password}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      First Name *
                    </label>
                    <input
                      type="text"
                      value={staffForm.firstName}
                      onChange={(e) => {
                        setStaffForm({...staffForm, firstName: e.target.value});
                        if (validationErrors.firstName) {
                          setValidationErrors(prev => ({...prev, firstName: ''}));
                        }
                      }}
                      required
                      className={cn(
                        "w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500",
                        validationErrors.firstName ? "border-red-500" : "border-gray-300"
                      )}
                    />
                    {validationErrors.firstName && (
                      <p className="mt-1 text-sm text-red-600">{validationErrors.firstName}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      value={staffForm.lastName}
                      onChange={(e) => {
                        setStaffForm({...staffForm, lastName: e.target.value});
                        if (validationErrors.lastName) {
                          setValidationErrors(prev => ({...prev, lastName: ''}));
                        }
                      }}
                      required
                      className={cn(
                        "w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500",
                        validationErrors.lastName ? "border-red-500" : "border-gray-300"
                      )}
                    />
                    {validationErrors.lastName && (
                      <p className="mt-1 text-sm text-red-600">{validationErrors.lastName}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    value={staffForm.phone}
                    onChange={(e) => handlePhoneChange(e.target.value, 'create')}
                    required
                    placeholder="10-digit number (e.g., 0937283632)"
                    className={cn(
                      "w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500",
                      validationErrors.phone ? "border-red-500" : "border-gray-300"
                    )}
                  />
                  {validationErrors.phone && (
                    <p className="mt-1 text-sm text-red-600">{validationErrors.phone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address
                  </label>
                  <textarea
                    value={staffForm.address}
                    onChange={(e) => setStaffForm({...staffForm, address: e.target.value})}
                    rows={2}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button 
                    type="button" 
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                    onClick={() => {
                      setShowCreateModal(false);
                      setStaffForm({
                        username: '',
                        email: '',
                        password: '',
                        firstName: '',
                        lastName: '',
                        phone: '',
                        address: ''
                      });
                      setValidationErrors({});
                    }}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                    disabled={submitting}
                  >
                    {submitting ? 'Creating...' : 'Create Staff'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full">
            <div className="p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                Edit User: {selectedUser.firstName} {selectedUser.lastName}
              </h3>
              <form onSubmit={handleUpdateUser} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      First Name *
                    </label>
                    <input
                      type="text"
                      value={editForm.firstName}
                      onChange={(e) => {
                        setEditForm({...editForm, firstName: e.target.value});
                        if (validationErrors.firstName) {
                          setValidationErrors(prev => ({...prev, firstName: ''}));
                        }
                      }}
                      required
                      className={cn(
                        "w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500",
                        validationErrors.firstName ? "border-red-500" : "border-gray-300"
                      )}
                    />
                    {validationErrors.firstName && (
                      <p className="mt-1 text-sm text-red-600">{validationErrors.firstName}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      value={editForm.lastName}
                      onChange={(e) => {
                        setEditForm({...editForm, lastName: e.target.value});
                        if (validationErrors.lastName) {
                          setValidationErrors(prev => ({...prev, lastName: ''}));
                        }
                      }}
                      required
                      className={cn(
                        "w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500",
                        validationErrors.lastName ? "border-red-500" : "border-gray-300"
                      )}
                    />
                    {validationErrors.lastName && (
                      <p className="mt-1 text-sm text-red-600">{validationErrors.lastName}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={editForm.phone}
                    onChange={(e) => handlePhoneChange(e.target.value, 'edit')}
                    placeholder="10-digit number"
                    className={cn(
                      "w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500",
                      validationErrors.phone ? "border-red-500" : "border-gray-300"
                    )}
                  />
                  {validationErrors.phone && (
                    <p className="mt-1 text-sm text-red-600">{validationErrors.phone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address
                  </label>
                  <textarea
                    value={editForm.address}
                    onChange={(e) => setEditForm({...editForm, address: e.target.value})}
                    rows={2}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {selectedUser.userType !== 'ADMIN' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      User Type
                    </label>
                    <select
                      value={editForm.userType}
                      onChange={(e) => setEditForm({...editForm, userType: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="CUSTOMER">Customer</option>
                      <option value="STAFF">Staff</option>
                    </select>
                  </div>
                )}

                <div className="flex justify-end space-x-3 pt-4">
                  <button 
                    type="button" 
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                    onClick={() => {
                      setShowEditModal(false);
                      setSelectedUser(null);
                      setValidationErrors({});
                    }}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                    disabled={submitting}
                  >
                    {submitting ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;