import { useEffect, useRef, useState } from 'react'
import '../styles/Products.css'

const BUSINESS_ID = 1

const emptyProductForm = {
  name: '',
  sku: '',
  category: '',
  description: '',
  price: '',
  cost_price: '',
  stock_quantity: '',
  low_stock_threshold: '5',
}

function Products() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const [showAddModal, setShowAddModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [productForm, setProductForm] = useState(
    emptyProductForm
  )

  const [openMenuId, setOpenMenuId] = useState(null)
  const [editingProduct, setEditingProduct] = useState(null)

  const menuRef = useRef(null)

  async function fetchProducts() {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(
        `http://127.0.0.1:5050/products/${BUSINESS_ID}`
      )

      if (!response.ok) {
        throw new Error(
          'Unable to load products.'
        )
      }

      const data = await response.json()

      if (Array.isArray(data)) {
        setProducts(data)
      } else if (Array.isArray(data.products)) {
        setProducts(data.products)
      } else if (Array.isArray(data.results)) {
        setProducts(data.results)
      } else {
        setProducts([])
      }
    } catch (err) {
      console.error(err)

      setError(
        'Unable to connect to the AICA backend.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false

    async function loadInitialProducts() {
      try {
        const response = await fetch(
          `http://127.0.0.1:5050/products/${BUSINESS_ID}`
        )

        if (!response.ok) {
          throw new Error(
            'Unable to load products.'
          )
        }

        const data = await response.json()

        if (cancelled) {
          return
        }

        if (Array.isArray(data)) {
          setProducts(data)
        } else if (Array.isArray(data.products)) {
          setProducts(data.products)
        } else if (Array.isArray(data.results)) {
          setProducts(data.results)
        } else {
          setProducts([])
        }

        setError('')
      } catch (err) {
        if (cancelled) {
          return
        }

        console.error(err)

        setError(
          'Unable to connect to the AICA backend.'
        )
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadInitialProducts()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    function handleDocumentClick(event) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setOpenMenuId(null)
      }
    }

    document.addEventListener(
      'mousedown',
      handleDocumentClick
    )

    return () => {
      document.removeEventListener(
        'mousedown',
        handleDocumentClick
      )
    }
  }, [])

  const filteredProducts = products.filter(
    (product) => {
      const searchTerm =
        search.trim().toLowerCase()

      if (!searchTerm) {
        return true
      }

      return (
        String(product.name || '')
          .toLowerCase()
          .includes(searchTerm) ||
        String(product.sku || '')
          .toLowerCase()
          .includes(searchTerm) ||
        String(product.category || '')
          .toLowerCase()
          .includes(searchTerm) ||
        String(product.description || '')
          .toLowerCase()
          .includes(searchTerm)
      )
    }
  )

  function openAddModal() {
    setOpenMenuId(null)
    setEditingProduct(null)
    setProductForm(emptyProductForm)
    setFormError('')
    setShowAddModal(true)
  }

  function closeProductModal() {
    if (saving) {
      return
    }

    setShowAddModal(false)
    setEditingProduct(null)
    setProductForm(emptyProductForm)
    setFormError('')
  }

  function handleFormChange(event) {
    const { name, value } = event.target

    setProductForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  function openProductMenu(productId) {
    setOpenMenuId((current) =>
      current === productId
        ? null
        : productId
    )
  }

  function openEditModal(product) {
    setOpenMenuId(null)
    setEditingProduct(product)
    setFormError('')

    setProductForm({
      name: product.name || '',
      sku: product.sku || '',
      category: product.category || '',
      description: product.description || '',
      price:
        product.price !== null &&
        product.price !== undefined
          ? String(product.price)
          : '',
      cost_price:
        product.cost_price !== null &&
        product.cost_price !== undefined
          ? String(product.cost_price)
          : '',
      stock_quantity:
        product.stock_quantity !== null &&
        product.stock_quantity !== undefined
          ? String(product.stock_quantity)
          : '0',
      low_stock_threshold:
        product.low_stock_threshold !== null &&
        product.low_stock_threshold !== undefined
          ? String(
              product.low_stock_threshold
            )
          : '5',
    })

    setShowAddModal(true)
  }

  async function handleSaveProduct(event) {
    event.preventDefault()

    setFormError('')

    if (!productForm.name.trim()) {
      setFormError(
        'Product name is required.'
      )
      return
    }

    if (
      productForm.price === '' ||
      Number(productForm.price) < 0
    ) {
      setFormError(
        'Please enter a valid selling price.'
      )
      return
    }

    if (
      productForm.stock_quantity === '' ||
      Number(productForm.stock_quantity) < 0
    ) {
      setFormError(
        'Please enter a valid stock quantity.'
      )
      return
    }

    if (
      productForm.low_stock_threshold === '' ||
      Number(
        productForm.low_stock_threshold
      ) < 0
    ) {
      setFormError(
        'Please enter a valid low stock threshold.'
      )
      return
    }

    if (
      productForm.cost_price !== '' &&
      Number(productForm.cost_price) < 0
    ) {
      setFormError(
        'Please enter a valid cost price.'
      )
      return
    }

    setSaving(true)

    try {
      const isEditing =
        editingProduct !== null

      const url = isEditing
        ? `http://127.0.0.1:5050/products/${BUSINESS_ID}/${editingProduct.id}`
        : `http://127.0.0.1:5050/products/${BUSINESS_ID}`

      const method = isEditing
        ? 'PUT'
        : 'POST'

      const response = await fetch(
        url,
        {
          method,
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: productForm.name.trim(),

            sku:
              productForm.sku.trim() ||
              null,

            category:
              productForm.category.trim() ||
              null,

            description:
              productForm.description.trim() ||
              null,

            price: Number(
              productForm.price
            ),

            cost_price:
              productForm.cost_price === ''
                ? null
                : Number(
                    productForm.cost_price
                  ),

            stock_quantity: Number(
              productForm.stock_quantity
            ),

            low_stock_threshold:
              productForm.low_stock_threshold === ''
                ? 5
                : Number(
                    productForm.low_stock_threshold
                  ),

            status: isEditing
              ? editingProduct.status ||
                'active'
              : 'active',
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.error ||
          data.message ||
          (
            isEditing
              ? 'Unable to update product.'
              : 'Unable to create product.'
          )
        )
      }

      setShowAddModal(false)
      setEditingProduct(null)
      setProductForm(emptyProductForm)
      setFormError('')

      await fetchProducts()
    } catch (err) {
      console.error(err)

      setFormError(
        err.message ||
        'Unable to save product.'
      )
    } finally {
      setSaving(false)
    }
  }

  function getStockStatus(product) {
    const stock = Number(
      product.stock_quantity || 0
    )

    const threshold = Number(
      product.low_stock_threshold ?? 5
    )

    if (stock <= 0) {
      return {
        label: 'Out of stock',
        className: 'out',
      }
    }

    if (stock <= threshold) {
      return {
        label: 'Low stock',
        className: 'low',
      }
    }

    return {
      label: 'In stock',
      className: 'good',
    }
  }

  function formatPrice(value) {
    const amount = Number(
      value || 0
    )

    return new Intl.NumberFormat(
      'en-ZA',
      {
        style: 'currency',
        currency: 'ZAR',
        minimumFractionDigits: 2,
      }
    ).format(amount)
  }

  function getProductInitial(product) {
    const name =
      product?.name || 'P'

    return name
      .trim()
      .charAt(0)
      .toUpperCase()
  }

  return (
    <section className="products-page">

      <div className="products-header">

        <div>

          <div className="products-eyebrow">
            CATALOGUE
          </div>

          <h1>
            Products
          </h1>

          <p>
            Manage your products, pricing and inventory.
          </p>

        </div>

        <button
          className="add-product-button"
          type="button"
          onClick={openAddModal}
        >
          <span className="add-product-plus">
            +
          </span>

          Add Product
        </button>

      </div>

      {error && (
        <div className="products-error">

          <div>

            <strong>
              Connection error
            </strong>

            <span>
              {error}
            </span>

          </div>

          <button
            type="button"
            onClick={fetchProducts}
          >
            Retry
          </button>

        </div>
      )}

      <div className="products-toolbar">

        <div className="product-search">

          <span className="search-icon">
            <span className="search-icon-circle"></span>
          </span>

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

          {search && (
            <button
              className="clear-search"
              type="button"
              onClick={() =>
                setSearch('')
              }
              aria-label="Clear search"
            >
              ×
            </button>
          )}

        </div>

        <div className="product-summary">

          <span>
            {filteredProducts.length}
          </span>{' '}

          {filteredProducts.length === 1
            ? 'product'
            : 'products'}

        </div>

      </div>

      {loading ? (

        <div className="products-card">

          <div className="products-loading">

            <div className="loading-spinner"></div>

            <span>
              Loading products...
            </span>

          </div>

        </div>

      ) : filteredProducts.length === 0 ? (

        <div className="products-empty">

          <div className="empty-mark">
            +
          </div>

          <h2>
            {search
              ? 'No products found'
              : 'No products yet'}
          </h2>

          <p>
            {search
              ? 'Try a different search term.'
              : 'Add your first product to start managing your catalogue.'}
          </p>

          {!search && (
            <button
              className="empty-add-button"
              type="button"
              onClick={openAddModal}
            >
              Add your first product
            </button>
          )}

        </div>

      ) : (

        <div className="products-card">

          <div className="products-table-wrapper">

            <table className="products-table">

              <thead>

                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th></th>
                </tr>

              </thead>

              <tbody>

                {filteredProducts.map(
                  (product) => {

                    const stockStatus =
                      getStockStatus(
                        product
                      )

                    return (
                      <tr
                        key={product.id}
                      >

                        <td>

                          <div className="product-name-cell">

                            <div className="product-avatar">
                              {getProductInitial(
                                product
                              )}
                            </div>

                            <div className="product-name-content">

                              <strong>
                                {product.name}
                              </strong>

                              {product.description && (
                                <span>
                                  {
                                    product.description
                                  }
                                </span>
                              )}

                            </div>

                          </div>

                        </td>

                        <td>
                          <span className="sku">
                            {product.sku ||
                              '—'}
                          </span>
                        </td>

                        <td>
                          <span className="product-category">
                            {product.category ||
                              'Uncategorised'}
                          </span>
                        </td>

                        <td>
                          <span className="product-price">
                            {formatPrice(
                              product.price
                            )}
                          </span>
                        </td>

                        <td>
                          <span className="stock-number">
                            {
                              product.stock_quantity ??
                              0
                            }
                          </span>
                        </td>

                        <td>

                          <span
                            className={`stock-status ${stockStatus.className}`}
                          >

                            <span className="status-dot"></span>

                            {
                              stockStatus.label
                            }

                          </span>

                        </td>

                        <td>

                          <div
                            className="product-action-wrapper"
                            ref={
                              openMenuId ===
                              product.id
                                ? menuRef
                                : null
                            }
                          >

                            <button
                              className={`product-action ${
                                openMenuId ===
                                product.id
                                  ? 'active'
                                  : ''
                              }`}
                              type="button"
                              aria-label={`Actions for ${product.name}`}
                              aria-expanded={
                                openMenuId ===
                                product.id
                              }
                              onClick={() =>
                                openProductMenu(
                                  product.id
                                )
                              }
                            >

                              <span></span>
                              <span></span>
                              <span></span>

                            </button>

                            {openMenuId ===
                              product.id && (

                              <div className="product-action-menu">

                                <button
                                  type="button"
                                  onClick={() =>
                                    openEditModal(
                                      product
                                    )
                                  }
                                >

                                  <span className="menu-item-title">
                                    Edit Product
                                  </span>

                                  <span className="menu-item-description">
                                    Update product details
                                  </span>

                                </button>

                                <button
                                  type="button"
                                  disabled
                                  className="menu-item-disabled"
                                >

                                  <span className="menu-item-title">
                                    Adjust Stock
                                  </span>

                                  <span className="menu-item-description">
                                    Coming with Inventory
                                  </span>

                                </button>

                                <div className="product-menu-divider"></div>

                                <button
                                  type="button"
                                  disabled
                                  className="menu-item-disabled archive-item"
                                >

                                  <span className="menu-item-title">
                                    Archive Product
                                  </span>

                                  <span className="menu-item-description">
                                    Coming next
                                  </span>

                                </button>

                              </div>

                            )}

                          </div>

                        </td>

                      </tr>
                    )
                  }
                )}

              </tbody>

            </table>

          </div>

        </div>

      )}

      {showAddModal && (

        <div
          className="product-modal-overlay"
          onMouseDown={(event) => {

            if (
              event.target ===
              event.currentTarget
            ) {
              closeProductModal()
            }

          }}
        >

          <div className="product-modal">

            <div className="product-modal-header">

              <div>

                <div className="modal-eyebrow">
                  PRODUCT CATALOGUE
                </div>

                <h2>
                  {editingProduct
                    ? 'Edit Product'
                    : 'Add Product'}
                </h2>

                <p>
                  {editingProduct
                    ? 'Update your product information and pricing.'
                    : 'Add a product to your AICA catalogue.'}
                </p>

              </div>

              <button
                className="product-modal-close"
                type="button"
                onClick={
                  closeProductModal
                }
                disabled={saving}
                aria-label="Close"
              >
                ×
              </button>

            </div>

            <form
              className="product-form"
              onSubmit={
                handleSaveProduct
              }
            >

              <div className="product-form-grid">

                <div className="product-form-field full">

                  <label htmlFor="name">
                    Product name *
                  </label>

                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={
                      productForm.name
                    }
                    onChange={
                      handleFormChange
                    }
                    placeholder="e.g. Nike Air Max 270"
                    autoFocus
                  />

                </div>

                <div className="product-form-field">

                  <label htmlFor="sku">
                    SKU
                  </label>

                  <input
                    id="sku"
                    name="sku"
                    type="text"
                    value={
                      productForm.sku
                    }
                    onChange={
                      handleFormChange
                    }
                    placeholder="e.g. NKE-AM270-10"
                  />

                </div>

                <div className="product-form-field">

                  <label htmlFor="category">
                    Category
                  </label>

                  <input
                    id="category"
                    name="category"
                    type="text"
                    value={
                      productForm.category
                    }
                    onChange={
                      handleFormChange
                    }
                    placeholder="e.g. Shoes"
                  />

                </div>

                <div className="product-form-field full">

                  <label htmlFor="description">
                    Description
                  </label>

                  <textarea
                    id="description"
                    name="description"
                    value={
                      productForm.description
                    }
                    onChange={
                      handleFormChange
                    }
                    placeholder="Describe the product..."
                    rows="3"
                  />

                </div>

                <div className="product-form-field">

                  <label htmlFor="price">
                    Selling price *
                  </label>

                  <div className="currency-input">

                    <span>
                      R
                    </span>

                    <input
                      id="price"
                      name="price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={
                        productForm.price
                      }
                      onChange={
                        handleFormChange
                      }
                      placeholder="0.00"
                    />

                  </div>

                </div>

                <div className="product-form-field">

                  <label htmlFor="cost_price">
                    Cost price
                  </label>

                  <div className="currency-input">

                    <span>
                      R
                    </span>

                    <input
                      id="cost_price"
                      name="cost_price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={
                        productForm.cost_price
                      }
                      onChange={
                        handleFormChange
                      }
                      placeholder="0.00"
                    />

                  </div>

                </div>

                <div className="product-form-field">

                  <label htmlFor="stock_quantity">
                    Stock quantity *
                  </label>

                  <input
                    id="stock_quantity"
                    name="stock_quantity"
                    type="number"
                    min="0"
                    step="1"
                    value={
                      productForm.stock_quantity
                    }
                    onChange={
                      handleFormChange
                    }
                    placeholder="0"
                  />

                </div>

                <div className="product-form-field">

                  <label htmlFor="low_stock_threshold">
                    Low stock threshold
                  </label>

                  <input
                    id="low_stock_threshold"
                    name="low_stock_threshold"
                    type="number"
                    min="0"
                    step="1"
                    value={
                      productForm.low_stock_threshold
                    }
                    onChange={
                      handleFormChange
                    }
                    placeholder="5"
                  />

                </div>

              </div>

              {formError && (

                <div className="product-form-error">
                  {formError}
                </div>

              )}

              <div className="product-form-actions">

                <button
                  className="product-cancel-button"
                  type="button"
                  onClick={
                    closeProductModal
                  }
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  className="product-save-button"
                  type="submit"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingProduct
                      ? 'Save Changes'
                      : 'Save Product'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </section>
  )
}

export default Products
