import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/react';
import { adminApi } from '../../services/api';

export default function AdminCategoriesPage() {
  const { getToken } = useAuth();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      const data = await adminApi.getCategories(token);
      setCategories(data);
    } catch (err) {
      setError(err.message || 'Failed to load categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }

    try {
      setSaving(true);
      const token = await getToken();
      if (editingId) {
        await adminApi.updateCategory(token, editingId, { name, description });
        setFeedback('Category updated.');
      } else {
        await adminApi.createCategory(token, { name, description });
        setFeedback('Category added.');
      }
      resetForm();
      await loadCategories();
    } catch (err) {
      setError(err.message || 'Could not save category.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (cat) => {
    setEditingId(cat._id);
    setName(cat.name);
    setDescription(cat.description || '');
    setError('');
    setFeedback('');
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    setError('');
    setFeedback('');
    try {
      const token = await getToken();
      await adminApi.deleteCategory(token, cat._id);
      setFeedback('Category deleted.');
      await loadCategories();
    } catch (err) {
      setError(err.message || 'Could not delete category.');
    }
  };

  return (
    <div>
      <h1 className="font-serif fw-bold mb-1">Categories</h1>
      <p className="text-muted small mb-4">Manage bakery menu categories</p>

      {error && <div className="alert alert-danger py-2">{error}</div>}
      {feedback && <div className="alert alert-success py-2">{feedback}</div>}

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="ab-surface-card p-4">
            <h2 className="font-serif fs-5 fw-bold mb-3">
              {editingId ? 'Edit Category' : 'Add Category'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold">Category Name *</label>
                <input
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Brownies"
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Description (Optional)</label>
                <textarea
                  rows="3"
                  className="form-control"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description..."
                />
              </div>
              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-bakery" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Update' : 'Add Category'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    className="btn btn-bakery-outline"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="ab-surface-card p-4">
            <h2 className="font-serif fs-5 fw-bold mb-3">All Categories</h2>
            {loading ? (
              <div className="text-muted">Loading categories...</div>
            ) : categories.length === 0 ? (
              <div className="text-muted">No categories yet.</div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Description</th>
                      <th>Products</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((cat) => (
                      <tr key={cat._id}>
                        <td className="fw-semibold">{cat.name}</td>
                        <td className="small text-muted">{cat.description || '—'}</td>
                        <td>{cat.productCount ?? 0}</td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary me-2"
                            onClick={() => handleEdit(cat)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(cat)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
