import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/react';
import { adminApi } from '../../services/api';
import { formatPrice } from '../../utils/format';

const SUPPLIED_IMAGE_PRESETS = [
  { label: 'Fudge Brownies', path: '/images/products/brownies.jpg' },
  { label: 'Chocolate Cookies', path: '/images/products/cookies.jpg' },
  { label: 'Banana Bread', path: '/images/products/banana-bread.jpg' },
  { label: 'Molten Chocolate Cake', path: '/images/products/molten-chocolate-cake.jpg' },
  { label: 'Custom Heart Cake', path: '/images/products/custom-heart-cake.jpg' },
];

const emptyForm = {
  name: '',
  description: '',
  category: '',
  image: '/images/products/brownies.jpg',
  price: '',
  variant: '',
  isAvailable: true,
  isFeatured: false,
};

export default function AdminProductsPage() {
  const { getToken } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      const [prods, cats] = await Promise.all([
        adminApi.getProducts(token),
        adminApi.getCategories(token),
      ]);
      setProducts(prods);
      setCategories(cats);
      if (!editingId && cats.length > 0 && !form.category) {
        setForm((prev) => ({ ...prev, category: cats[0]._id }));
      }
    } catch (err) {
      setError(err.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      category: categories[0]?._id || '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    if (!form.name.trim()) {
      setError('Product name is required.');
      return;
    }
    if (!form.category) {
      setError('Please select a category (create one in Categories first if empty).');
      return;
    }
    if (form.price === '' || Number(form.price) < 0) {
      setError('Please enter a valid price.');
      return;
    }

    try {
      setSaving(true);
      const token = await getToken();
      const payload = {
        ...form,
        price: Number(form.price),
      };

      if (editingId) {
        await adminApi.updateProduct(token, editingId, payload);
        setFeedback('Product updated.');
      } else {
        await adminApi.createProduct(token, payload);
        setFeedback('Product created.');
      }
      resetForm();
      await loadAll();
    } catch (err) {
      setError(err.message || 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (prod) => {
    setEditingId(prod._id);
    setForm({
      name: prod.name,
      description: prod.description || '',
      category: prod.category?._id || prod.category || '',
      image: prod.image || '/images/products/brownies.jpg',
      price: String(prod.price),
      variant: prod.variant || '',
      isAvailable: Boolean(prod.isAvailable),
      isFeatured: Boolean(prod.isFeatured),
    });
    setError('');
    setFeedback('');
  };

  const handleDelete = async (prod) => {
    if (!window.confirm(`Delete product "${prod.name}"?`)) return;
    setError('');
    setFeedback('');
    try {
      const token = await getToken();
      await adminApi.deleteProduct(token, prod._id);
      setFeedback('Product deleted.');
      if (editingId === prod._id) resetForm();
      await loadAll();
    } catch (err) {
      setError(err.message || 'Could not delete product.');
    }
  };

  return (
    <div>
      <h1 className="font-serif fw-bold mb-1">Products</h1>
      <p className="text-muted small mb-4">Add, edit, or manage bakery menu products</p>

      {error && <div className="alert alert-danger py-2">{error}</div>}
      {feedback && <div className="alert alert-success py-2">{feedback}</div>}

      <div className="row g-4">
        {/* Form */}
        <div className="col-xl-4">
          <div className="ab-surface-card p-4">
            <h2 className="font-serif fs-5 fw-bold mb-3">
              {editingId ? 'Edit Product' : 'Add Product'}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold">Product Name *</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Fudge Chocolate Brownies"
                  required
                />
              </div>

              <div className="row g-2 mb-3">
                <div className="col-sm-6">
                  <label className="form-label fw-semibold">Category *</label>
                  <select
                    className="form-select"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-sm-6">
                  <label className="form-label fw-semibold">Price (Rs.) *</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    className="form-control"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="1200"
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Size / Variant (Optional)</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.variant}
                  onChange={(e) => setForm({ ...form, variant: e.target.value })}
                  placeholder="e.g. Box of 4, 1 lb"
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Product Photo</label>
                <select
                  className="form-select mb-2"
                  value={
                    SUPPLIED_IMAGE_PRESETS.some((p) => p.path === form.image) ? form.image : ''
                  }
                  onChange={(e) => {
                    if (e.target.value) setForm({ ...form, image: e.target.value });
                  }}
                >
                  <option value="">Choose a bakery photo or enter URL below</option>
                  {SUPPLIED_IMAGE_PRESETS.map((preset) => (
                    <option key={preset.path} value={preset.path}>
                      {preset.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="/images/products/brownies.jpg or https://..."
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Description</label>
                <textarea
                  rows="3"
                  className="form-control"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe ingredients, servings, or advance notice..."
                />
              </div>

              <div className="form-check mb-2">
                <input
                  id="prodAvailable"
                  type="checkbox"
                  className="form-check-input"
                  checked={form.isAvailable}
                  onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                />
                <label htmlFor="prodAvailable" className="form-check-label">
                  Available for customers
                </label>
              </div>

              <div className="form-check mb-3">
                <input
                  id="prodFeatured"
                  type="checkbox"
                  className="form-check-input"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                />
                <label htmlFor="prodFeatured" className="form-check-label">
                  Show in Homepage Favourites
                </label>
              </div>

              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-bakery" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Update Product' : 'Add Product'}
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

        {/* Table */}
        <div className="col-xl-8">
          <div className="ab-surface-card p-4">
            <h2 className="font-serif fs-5 fw-bold mb-3">All Products</h2>

            {loading ? (
              <div className="text-muted">Loading products...</div>
            ) : products.length === 0 ? (
              <div className="text-muted">No products added yet.</div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((prod) => (
                      <tr key={prod._id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <img
                              src={prod.image || '/images/products/brownies.jpg'}
                              alt={prod.name}
                              className="rounded"
                              style={{ width: 46, height: 46, objectFit: 'cover' }}
                            />
                            <div>
                              <div className="fw-semibold">{prod.name}</div>
                              {prod.variant && (
                                <div className="small text-muted">{prod.variant}</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>{prod.category?.name || '—'}</td>
                        <td className="fw-semibold">{formatPrice(prod.price)}</td>
                        <td>
                          <span
                            className={`badge me-1 ${
                              prod.isAvailable ? 'bg-success' : 'bg-secondary'
                            }`}
                          >
                            {prod.isAvailable ? 'Available' : 'Unavailable'}
                          </span>
                          {prod.isFeatured && (
                            <span className="badge bg-warning text-dark">Featured</span>
                          )}
                        </td>
                        <td className="text-end text-nowrap">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary me-2"
                            onClick={() => handleEdit(prod)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(prod)}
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
