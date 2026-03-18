import React, { useState, useEffect } from 'react';
import adminService from '../../services/admin.service';
import type{ Room } from '../../types/booking.types';

const RoomManagement: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    roomType: '',
    status: '',
    page: 0,
    size: 10
  });
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [formData, setFormData] = useState({
    roomNumber: '',
    roomType: 'SINGLE' as const,
    pricePerNight: 0,
    capacity: 1,
    floor: 1,
    amenities: [] as string[],
    status: 'AVAILABLE' as const,
    description: ''
  });
  const [amenityInput, setAmenityInput] = useState('');

  useEffect(() => {
    loadRooms();
  }, [filters]);

  const loadRooms = async () => {
    try {
      setLoading(true);
      const response = await adminService.getAllRooms(filters);
      setRooms(response.content);
      setTotalPages(response.totalPages);
      setTotalElements(response.totalElements);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load rooms');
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

  const handleAddAmenity = () => {
    if (amenityInput.trim()) {
      setFormData({
        ...formData,
        amenities: [...formData.amenities, amenityInput.trim()]
      });
      setAmenityInput('');
    }
  };

  const handleRemoveAmenity = (index: number) => {
    setFormData({
      ...formData,
      amenities: formData.amenities.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingRoom) {
        await adminService.updateRoom(editingRoom.id, formData);
      } else {
        await adminService.createRoom(formData);
      }
      setShowModal(false);
      setEditingRoom(null);
      resetForm();
      loadRooms();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save room');
    }
  };

  const handleEdit = (room: Room) => {
    setEditingRoom(room);
    setFormData({
      roomNumber: room.roomNumber,
      roomType: room.roomType,
      pricePerNight: room.pricePerNight,
      capacity: room.capacity,
      floor: room.floor,
      amenities: room.amenities || [],
      status: room.status,
      description: room.description || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this room?')) {
      try {
        await adminService.deleteRoom(id);
        loadRooms();
      } catch (err: any) {
        alert(err.response?.data?.message || 'Failed to delete room');
      }
    }
  };

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await adminService.updateRoomStatus(id, status);
      loadRooms();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update room status');
    }
  };

  const resetForm = () => {
    setFormData({
      roomNumber: '',
      roomType: 'SINGLE',
      pricePerNight: 0,
      capacity: 1,
      floor: 1,
      amenities: [],
      status: 'AVAILABLE',
      description: ''
    });
    setAmenityInput('');
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'AVAILABLE': return 'badge-success';
      case 'OCCUPIED': return 'badge-danger';
      case 'MAINTENANCE': return 'badge-warning';
      case 'CLEANING': return 'badge-info';
      default: return '';
    }
  };

  if (loading) return <div className="loading-spinner">Loading rooms...</div>;

  return (
    <div className="admin-section">
      <div className="section-header">
        <h2>Room Management</h2>
        <button className="btn-primary" onClick={() => {
          resetForm();
          setEditingRoom(null);
          setShowModal(true);
        }}>
          + Add Room
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Filters */}
      <div className="filters-bar">
        <select 
          value={filters.roomType} 
          onChange={(e) => handleFilterChange('roomType', e.target.value)}
        >
          <option value="">All Types</option>
          <option value="SINGLE">Single</option>
          <option value="DOUBLE">Double</option>
          <option value="SUITE">Suite</option>
          <option value="DELUXE">Deluxe</option>
        </select>

        <select 
          value={filters.status} 
          onChange={(e) => handleFilterChange('status', e.target.value)}
        >
          <option value="">All Status</option>
          <option value="AVAILABLE">Available</option>
          <option value="OCCUPIED">Occupied</option>
          <option value="MAINTENANCE">Maintenance</option>
          <option value="CLEANING">Cleaning</option>
        </select>
      </div>

      {/* Rooms Table */}
      <table className="data-table">
        <thead>
          <tr>
            <th>Room #</th>
            <th>Type</th>
            <th>Price</th>
            <th>Capacity</th>
            <th>Floor</th>
            <th>Amenities</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rooms.map(room => (
            <tr key={room.id}>
              <td>{room.roomNumber}</td>
              <td>{room.roomType}</td>
              <td>${room.pricePerNight}</td>
              <td>{room.capacity}</td>
              <td>{room.floor}</td>
              <td>
                <div className="amenities-list">
                  {room.amenities?.slice(0, 2).map((a, i) => (
                    <span key={i} className="amenity-tag">{a}</span>
                  ))}
                  {room.amenities?.length > 2 && (
                    <span className="amenity-tag">+{room.amenities.length - 2}</span>
                  )}
                </div>
              </td>
              <td>
                <select
                  value={room.status}
                  onChange={(e) => handleStatusChange(room.id, e.target.value)}
                  className={`status-select ${getStatusBadgeClass(room.status)}`}
                >
                  <option value="AVAILABLE">Available</option>
                  <option value="OCCUPIED">Occupied</option>
                  <option value="MAINTENANCE">Maintenance</option>
                  <option value="CLEANING">Cleaning</option>
                </select>
              </td>
              <td className="actions">
                <button className="btn-icon" onClick={() => handleEdit(room)} title="Edit">✏️</button>
                <button className="btn-icon delete" onClick={() => handleDelete(room.id)} title="Delete">🗑️</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="pagination">
        <button 
          disabled={filters.page === 0}
          onClick={() => handlePageChange(filters.page - 1)}
        >
          Previous
        </button>
        <span>Page {filters.page + 1} of {totalPages}</span>
        <button 
          disabled={filters.page >= totalPages - 1}
          onClick={() => handlePageChange(filters.page + 1)}
        >
          Next
        </button>
      </div>

      {/* Room Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content large">
            <h3>{editingRoom ? 'Edit Room' : 'Add New Room'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Room Number</label>
                  <input
                    value={formData.roomNumber}
                    onChange={(e) => setFormData({...formData, roomNumber: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Room Type</label>
                  <select
                    value={formData.roomType}
                    onChange={(e) => setFormData({...formData, roomType: e.target.value as any})}
                    required
                  >
                    <option value="SINGLE">Single</option>
                    <option value="DOUBLE">Double</option>
                    <option value="SUITE">Suite</option>
                    <option value="DELUXE">Deluxe</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Price per Night ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.pricePerNight}
                    onChange={(e) => setFormData({...formData, pricePerNight: parseFloat(e.target.value)})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Capacity</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.capacity}
                    onChange={(e) => setFormData({...formData, capacity: parseInt(e.target.value)})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Floor</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.floor}
                    onChange={(e) => setFormData({...formData, floor: parseInt(e.target.value)})}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Amenities</label>
                <div className="amenities-input">
                  <input
                    value={amenityInput}
                    onChange={(e) => setAmenityInput(e.target.value)}
                    placeholder="Add amenity"
                  />
                  <button type="button" onClick={handleAddAmenity} className="btn-secondary">Add</button>
                </div>
                <div className="amenities-tags">
                  {formData.amenities.map((amenity, index) => (
                    <span key={index} className="amenity-tag">
                      {amenity}
                      <button type="button" onClick={() => handleRemoveAmenity(index)}>×</button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value as any})}
                >
                  <option value="AVAILABLE">Available</option>
                  <option value="OCCUPIED">Occupied</option>
                  <option value="MAINTENANCE">Maintenance</option>
                  <option value="CLEANING">Cleaning</option>
                </select>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows={3}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => {
                  setShowModal(false);
                  setEditingRoom(null);
                  resetForm();
                }}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingRoom ? 'Update' : 'Create'} Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomManagement;