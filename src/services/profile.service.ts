import api from './axios.config';
import type{ User } from '../types/auth.types';
import type{ ProfileUpdateRequest, PasswordChangeRequest } from '../types/profile.types';

class ProfileService {
  // Get user profile
  async getProfile(): Promise<User> {
    const response = await api.get('/user/profile');
    return response.data;
  }

  // Update profile
  async updateProfile(profileData: ProfileUpdateRequest): Promise<User> {
    const response = await api.put('/user/profile', profileData);
    
    // Update stored user data
    const currentUser = localStorage.getItem('user');
    if (currentUser) {
      const user = JSON.parse(currentUser);
      const updatedUser = { ...user, ...profileData };
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
    
    return response.data;
  }

  // Change password
  async changePassword(passwordData: PasswordChangeRequest): Promise<void> {
    await api.post('/user/change-password', passwordData);
  }

  // Upload profile picture
  async uploadProfilePicture(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/user/profile-picture', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    
    return response.data.url;
  }

  // Delete account
  async deleteAccount(): Promise<void> {
    await api.delete('/user/account');
    localStorage.clear();
  }
}

export default new ProfileService();