import { useRef, useState } from "react"
import * as XLSX from "xlsx"
import { useNavigate } from "react-router-dom"


const BUSINESS_ID = 1


const emptyProduct = {
  name: "",
  sku: "",
  category: "",
  price: "",
  cost_price: "",
  stock_quantity: "",
  low_stock_threshold: "5",
}


export default function Onboarding() {

  const navigate = useNavigate()


  const [currentStep, setCurrentStep] = useState(1)

  const [saving, setSaving] = useState(false)

  const [error, setError] = useState("")

  const [whatsappConnected, setWhatsappConnected] =
    useState(false)

  const [connectingWhatsApp, setConnectingWhatsApp] =
    useState(false)


  const [business, setBusiness] = useState({
    name: "",
    type: "",
    description: "",
    phone: "",
    email: "",
    country: "South Africa",
    currency: "ZAR",
  })


  const [products, setProducts] = useState([])

  const [showProductForm, setShowProductForm] =
    useState(false)

  const [showImportPreview, setShowImportPreview] =
    useState(false)

  const [importedProducts, setImportedProducts] =
    useState([])

  const [importFileName, setImportFileName] =
    useState("")

  const productFileInputRef = useRef(null)


  const [productForm, setProductForm] =
    useState(emptyProduct)

  const [editingProductIndex, setEditingProductIndex] =
    useState(null)


  const [aiSettings, setAiSettings] = useState({
    name: "AICA",
    tone: "professional",
    greeting:
      "Hi! Welcome to our business. How can I help you today?",
    allowRecommendations: true,
    allowUpselling: true,
    allowOrders: true,
  })


  const steps = [
    {
      number: 1,
      title: "Business setup",
    },
    {
      number: 2,
      title: "WhatsApp",
    },
    {
      number: 3,
      title: "Products",
    },
    {
      number: 4,
      title: "AI salesperson",
    },
    {
      number: 5,
      title: "Go live",
    },
  ]


  const handleBusinessChange = (event) => {

    const {
      name,
      value,
    } = event.target


    setBusiness((previous) => ({
      ...previous,
      [name]: value,
    }))


    if (error) {
      setError("")
    }
  }


  const handleConnectWhatsApp = () => {

    if (
      connectingWhatsApp ||
      whatsappConnected
    ) {
      return
    }


    setError("")

    setConnectingWhatsApp(true)


    /*
     * SIMULATED WHATSAPP CONNECTION
     *
     * This will eventually be replaced with
     * the real Meta WhatsApp Business connection.
     */

    setTimeout(() => {

      setWhatsappConnected(true)

      setConnectingWhatsApp(false)

    }, 1200)

  }


  const openAddProduct = () => {

    setError("")

    setEditingProductIndex(null)

    setProductForm(emptyProduct)

    setShowProductForm(true)

  }


  const openEditProduct = (index) => {

    setError("")

    const product = products[index]

    setEditingProductIndex(index)

    setProductForm({
      name: product.name || "",
      sku: product.sku || "",
      category: product.category || "",
      price:
        product.price !== undefined &&
        product.price !== null
          ? String(product.price)
          : "",
      cost_price:
        product.cost_price !== undefined &&
        product.cost_price !== null
          ? String(product.cost_price)
          : "",
      stock_quantity:
        product.stock_quantity !== undefined &&
        product.stock_quantity !== null
          ? String(product.stock_quantity)
          : "",
      low_stock_threshold:
        product.low_stock_threshold !== undefined &&
        product.low_stock_threshold !== null
          ? String(
              product.low_stock_threshold
            )
          : "5",
    })

    setShowProductForm(true)

  }


  const closeProductForm = () => {

    setShowProductForm(false)

    setEditingProductIndex(null)

    setProductForm(emptyProduct)

  }


  const handleProductChange = (event) => {

    const {
      name,
      value,
    } = event.target


    setProductForm((previous) => ({
      ...previous,
      [name]: value,
    }))


    if (error) {
      setError("")
    }

  }


  const handleSaveProduct = (event) => {

    event.preventDefault()

    setError("")


    if (!productForm.name.trim()) {

      setError(
        "Please enter a product name."
      )

      return

    }


    if (
      productForm.price === "" ||
      Number(productForm.price) < 0
    ) {

      setError(
        "Please enter a valid selling price."
      )

      return

    }


    if (
      productForm.stock_quantity === "" ||
      Number(productForm.stock_quantity) < 0
    ) {

      setError(
        "Please enter a valid stock quantity."
      )

      return

    }


    const product = {
      name: productForm.name.trim(),

      sku:
        productForm.sku.trim() ||
        null,

      category:
        productForm.category.trim() ||
        null,

      price:
        Number(productForm.price),

      cost_price:
        productForm.cost_price === ""
          ? null
          : Number(
              productForm.cost_price
            ),

      stock_quantity:
        Number(
          productForm.stock_quantity
        ),

      low_stock_threshold:
        productForm.low_stock_threshold === ""
          ? 5
          : Number(
              productForm.low_stock_threshold
            ),
    }


    if (
      editingProductIndex !== null
    ) {

      setProducts((previous) =>
        previous.map(
          (existingProduct, index) =>
            index === editingProductIndex
              ? product
              : existingProduct
        )
      )

    } else {

      setProducts((previous) => [
        ...previous,
        product,
      ])

    }


    closeProductForm()

  }


  const removeProduct = (index) => {

    setProducts((previous) =>
      previous.filter(
        (_, productIndex) =>
          productIndex !== index
      )
    )

  }


  /*
   * ==========================================
   * PRODUCT FILE IMPORT
   * ==========================================
   */

  const handleProductFileSelect = async (
    event
  ) => {

    const file =
      event.target.files?.[0]

    if (!file) {
      return
    }

    setError("")


    try {

      const fileName =
        file.name.toLowerCase()


      const isExcel =
        fileName.endsWith(".xlsx") ||
        fileName.endsWith(".xls")


      const isCSV =
        fileName.endsWith(".csv")


      if (!isExcel && !isCSV) {

        throw new Error(
          "Please select a CSV or Excel file."
        )

      }


      const arrayBuffer =
        await file.arrayBuffer()


      const workbook =
        XLSX.read(
          arrayBuffer,
          {
            type: "array",
          }
        )


      const firstSheetName =
        workbook.SheetNames[0]


      if (!firstSheetName) {

        throw new Error(
          "The file does not contain a worksheet."
        )

      }


      const worksheet =
        workbook.Sheets[
          firstSheetName
        ]


      const rows =
        XLSX.utils.sheet_to_json(
          worksheet,
          {
            defval: "",
          }
        )


      if (rows.length === 0) {

        throw new Error(
          "The spreadsheet does not contain any products."
        )

      }


      const normalise = (value) => {

        return String(value || "")
          .trim()
          .toLowerCase()
          .replace(/[_-]/g, " ")
          .replace(/\s+/g, " ")

      }


      const findColumn = (
        row,
        possibleNames
      ) => {

        const keys =
          Object.keys(row)

        for (
          const key of keys
        ) {

          const normalisedKey =
            normalise(key)

          if (
            possibleNames.includes(
              normalisedKey
            )
          ) {

            return key

          }

        }

        return null

      }


      const firstRow =
        rows[0]


      const nameColumn =
        findColumn(
          firstRow,
          [
            "product name",
            "name",
            "product",
            "product title",
            "title",
          ]
        )


      const skuColumn =
        findColumn(
          firstRow,
          [
            "sku",
            "product sku",
            "product code",
            "code",
          ]
        )


      const categoryColumn =
        findColumn(
          firstRow,
          [
            "category",
            "product category",
            "type",
          ]
        )


      const priceColumn =
        findColumn(
          firstRow,
          [
            "selling price",
            "price",
            "sale price",
            "retail price",
            "selling",
          ]
        )


      const costColumn =
        findColumn(
          firstRow,
          [
            "cost price",
            "cost",
            "buying price",
            "purchase price",
          ]
        )


      const stockColumn =
        findColumn(
          firstRow,
          [
            "stock",
            "quantity",
            "stock quantity",
            "inventory",
            "inventory quantity",
          ]
        )


      const thresholdColumn =
        findColumn(
          firstRow,
          [
            "low stock threshold",
            "low stock",
            "minimum stock",
            "reorder level",
            "reorder point",
          ]
        )


      if (!nameColumn) {

        throw new Error(
          "I couldn't find a Product Name column in this file."
        )

      }


      if (!priceColumn) {

        throw new Error(
          "I couldn't find a Selling Price column in this file."
        )

      }


      if (!stockColumn) {

        throw new Error(
          "I couldn't find a Stock column in this file."
        )

      }


      const parsedProducts =
        rows
          .map((row, index) => {

            const name =
              String(
                row[nameColumn] || ""
              ).trim()


            if (!name) {
              return null
            }


            const rawPrice =
              row[priceColumn]


            const rawCost =
              costColumn
                ? row[costColumn]
                : ""


            const rawStock =
              row[stockColumn]


            const rawThreshold =
              thresholdColumn
                ? row[thresholdColumn]
                : ""


            const price =
              Number(
                String(rawPrice)
                  .replace(/R/g, "")
                  .replace(/,/g, "")
                  .trim()
              )


            const stock =
              Number(
                String(rawStock)
                  .replace(/,/g, "")
                  .trim()
              )


            const cost =
              rawCost === "" ||
              rawCost === null ||
              rawCost === undefined
                ? null
                : Number(
                    String(rawCost)
                      .replace(/R/g, "")
                      .replace(/,/g, "")
                      .trim()
                  )


            const threshold =
              rawThreshold === "" ||
              rawThreshold === null ||
              rawThreshold === undefined
                ? 5
                : Number(
                    String(rawThreshold)
                      .replace(/,/g, "")
                      .trim()
                  )


            if (
              !Number.isFinite(price) ||
              price < 0
            ) {

              return {
                __invalid: true,
                __row: index + 2,
                __error:
                  "Invalid selling price",
                name,
              }

            }


            if (
              !Number.isFinite(stock) ||
              stock < 0
            ) {

              return {
                __invalid: true,
                __row: index + 2,
                __error:
                  "Invalid stock quantity",
                name,
              }

            }


            return {

              name,

              sku:
                skuColumn &&
                row[skuColumn]
                  ? String(
                      row[skuColumn]
                    ).trim()
                  : null,

              category:
                categoryColumn &&
                row[categoryColumn]
                  ? String(
                      row[categoryColumn]
                    ).trim()
                  : null,

              price,

              cost_price:
                cost !== null &&
                Number.isFinite(cost)
                  ? cost
                  : null,

              stock_quantity:
                stock,

              low_stock_threshold:
                Number.isFinite(
                  threshold
                )
                  ? threshold
                  : 5,

            }

          })
          .filter(Boolean)


      if (
        parsedProducts.length === 0
      ) {

        throw new Error(
          "No valid products were found in the file."
        )

      }


      setImportedProducts(
        parsedProducts
      )

      setImportFileName(
        file.name
      )

      setShowImportPreview(true)


    } catch (importError) {

      console.error(
        "Product import failed:",
        importError
      )

      setError(
        importError.message ||
        "Unable to read this product file."
      )

    } finally {

      event.target.value = ""

    }

  }


  const saveProducts = async () => {

    if (products.length === 0) {
      return true
    }


    const storedUser =
      localStorage.getItem("aica_user")


    let businessId =
      BUSINESS_ID


    if (storedUser) {

      try {

        const user =
          JSON.parse(storedUser)

        if (user.business_id) {
          businessId =
            user.business_id
        }

      } catch (parseError) {

        console.error(
          "Unable to read AICA user:",
          parseError
        )

      }

    }


    for (
      const product of products
    ) {

      const response = await fetch(
        `http://127.0.0.1:5050/products/${businessId}`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            ...product,
            status: "active",
          }),
        }
      )


      const data =
        await response.json()


      if (!response.ok) {

        throw new Error(
          data.error ||
          data.message ||
          `Unable to save ${product.name}.`
        )

      }

    }


    return true

  }


  const handleAIChange = (event) => {

    const {
      name,
      value,
      type,
      checked,
    } = event.target


    setAiSettings((previous) => ({
      ...previous,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }))

  }


  const handleContinue = async () => {

    /*
     * ==========================================
     * STEP 1
     * ==========================================
     */

    if (currentStep === 1) {

      setError("")


      if (!business.name.trim()) {

        setError(
          "Please enter your business name."
        )

        return
      }


      const storedUser =
        localStorage.getItem("aica_user")


      if (!storedUser) {

        setError(
          "Your session could not be found. Please sign in again."
        )

        return

      }


      let user


      try {

        user =
          JSON.parse(storedUser)

      } catch (parseError) {

        console.error(
          "Unable to read AICA user session:",
          parseError
        )

        setError(
          "Your session could not be read. Please sign in again."
        )

        return

      }


      if (!user.business_id) {

        setError(
          "Your business account could not be identified."
        )

        return

      }


      setSaving(true)


      try {

        const response = await fetch(
          `http://127.0.0.1:5050/businesses/${user.business_id}`,
          {
            method: "PATCH",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({

              name:
                business.name,

              business_type:
                business.type,

              description:
                business.description,

              phone:
                business.phone,

              email:
                business.email,

              country:
                business.country,

              currency:
                business.currency,

            }),
          }
        )


        const data =
          await response.json()


        if (!response.ok) {

          throw new Error(
            data.error ||
            "Unable to save your business information."
          )

        }


        localStorage.setItem(
          "aica_business",
          JSON.stringify(
            data.business
          )
        )


        setCurrentStep(2)

      } catch (saveError) {

        console.error(
          "Unable to save business:",
          saveError
        )

        setError(
          saveError.message ||
          "Something went wrong while saving your business."
        )

      } finally {

        setSaving(false)

      }


      return

    }


    /*
     * ==========================================
     * STEP 2 — WHATSAPP
     * ==========================================
     */

    if (currentStep === 2) {

      setError("")

      setCurrentStep(3)

      return

    }


    /*
     * ==========================================
     * STEP 3 — PRODUCTS
     * ==========================================
     */

    if (currentStep === 3) {

      setError("")

      setSaving(true)


      try {

        await saveProducts()

        setCurrentStep(4)

      } catch (productError) {

        console.error(
          "Unable to save onboarding products:",
          productError
        )

        setError(
          productError.message ||
          "Unable to save your products."
        )

      } finally {

        setSaving(false)

      }


      return

    }


    /*
     * ==========================================
     * STEP 4 — AI SALESPERSON
     * ==========================================
     */

    if (currentStep === 4) {

      setError("")

      localStorage.setItem(
        "aica_ai_config",
        JSON.stringify(aiSettings)
      )


      setCurrentStep(5)

      return

    }


    /*
     * ==========================================
     * STEP 5 — GO LIVE
     * ==========================================
     */

    if (currentStep === 5) {

      localStorage.setItem(
        "aica_onboarding_complete",
        "true"
      )


      navigate("/app")

    }

  }


  const handleBack = () => {

    if (
      saving ||
      connectingWhatsApp
    ) {
      return
    }


    if (currentStep > 1) {

      setError("")

      setCurrentStep(
        currentStep - 1
      )

    }

  }


  const handleSkip = () => {

    if (
      saving ||
      connectingWhatsApp
    ) {
      return
    }


    setError("")


    if (currentStep < 5) {

      setCurrentStep(
        currentStep + 1
      )

      return

    }


    localStorage.setItem(
      "aica_onboarding_complete",
      "true"
    )


    navigate("/app")

  }


  return (
    <div className="onboarding-page">

      <div className="onboarding-background">

        <div
          className="onboarding-glow onboarding-glow-one"
        />

        <div
          className="onboarding-glow onboarding-glow-two"
        />

      </div>


      <div className="onboarding-container">


        {/* ==============================
            HEADER
        ============================== */}

        <div className="onboarding-header">

          <div className="onboarding-brand">

            <div className="onboarding-brand-name">
              AICA
            </div>

            <div className="onboarding-brand-subtitle">
              TECHNOLOGIES
            </div>

          </div>


          <div className="onboarding-trial">

            <span>
              7-day free trial
            </span>

          </div>

        </div>


        {/* ==============================
            PROGRESS
        ============================== */}

        <div className="onboarding-progress">

          {steps.map((step, index) => {

            const completed =
              currentStep > step.number

            const active =
              currentStep === step.number


            return (

              <div
                className="onboarding-progress-step"
                key={step.number}
              >

                <div
                  className={
                    `onboarding-progress-circle ${
                      completed
                        ? "completed"
                        : ""
                    } ${
                      active
                        ? "active"
                        : ""
                    }`
                  }
                >

                  {completed
                    ? "✓"
                    : step.number
                  }

                </div>


                <div
                  className={
                    `onboarding-progress-label ${
                      active
                        ? "active"
                        : ""
                    }`
                  }
                >

                  {step.title}

                </div>


                {index <
                  steps.length - 1 && (

                  <div
                    className={
                      `onboarding-progress-line ${
                        completed
                          ? "completed"
                          : ""
                      }`
                    }
                  />

                )}

              </div>

            )

          })}

        </div>


        {/* ==============================
            CONTENT
        ============================== */}

        <div className="onboarding-content">


          {/* ==========================================
              STEP 1 — BUSINESS SETUP
          ========================================== */}

          {currentStep === 1 && (

            <div className="onboarding-step">

              <div className="onboarding-step-header">

                <div className="onboarding-eyebrow">
                  STEP 1 OF 5
                </div>


                <h1>
                  Let's set up your business
                </h1>


                <p>
                  Tell AICA a little about your
                  business so your AI salesperson
                  can represent you properly.
                </p>

              </div>


              <div className="onboarding-card">

                <div className="onboarding-form-grid">


                  <div className="onboarding-field full">

                    <label htmlFor="business-name">
                      Business name
                    </label>


                    <input
                      id="business-name"
                      name="name"
                      type="text"
                      placeholder="e.g. AICA Store"
                      value={business.name}
                      onChange={
                        handleBusinessChange
                      }
                    />

                  </div>


                  <div className="onboarding-field">

                    <label htmlFor="business-type">
                      Business type
                    </label>


                    <select
                      id="business-type"
                      name="type"
                      value={business.type}
                      onChange={
                        handleBusinessChange
                      }
                    >

                      <option value="">
                        Select business type
                      </option>

                      <option value="retail">
                        Retail
                      </option>

                      <option value="ecommerce">
                        E-commerce
                      </option>

                      <option value="restaurant">
                        Restaurant / Food
                      </option>

                      <option value="services">
                        Services
                      </option>

                      <option value="professional">
                        Professional Services
                      </option>

                      <option value="other">
                        Other
                      </option>

                    </select>

                  </div>


                  <div className="onboarding-field">

                    <label htmlFor="country">
                      Country
                    </label>


                    <select
                      id="country"
                      name="country"
                      value={business.country}
                      onChange={
                        handleBusinessChange
                      }
                    >

                      <option value="South Africa">
                        South Africa
                      </option>

                      <option value="Namibia">
                        Namibia
                      </option>

                      <option value="Botswana">
                        Botswana
                      </option>

                      <option value="Zimbabwe">
                        Zimbabwe
                      </option>

                      <option value="Other">
                        Other
                      </option>

                    </select>

                  </div>


                  <div className="onboarding-field full">

                    <label htmlFor="description">
                      What does your business do?
                    </label>


                    <textarea
                      id="description"
                      name="description"
                      placeholder="Tell AICA what your business sells or what services you provide..."
                      value={
                        business.description
                      }
                      onChange={
                        handleBusinessChange
                      }
                      rows="4"
                    />


                    <span className="onboarding-field-hint">

                      This helps your AI salesperson
                      understand your business.

                    </span>

                  </div>


                  <div className="onboarding-field">

                    <label htmlFor="phone">
                      Business phone
                    </label>


                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="+27 00 000 0000"
                      value={business.phone}
                      onChange={
                        handleBusinessChange
                      }
                    />

                  </div>


                  <div className="onboarding-field">

                    <label htmlFor="email">
                      Business email
                    </label>


                    <input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="hello@yourbusiness.com"
                      value={business.email}
                      onChange={
                        handleBusinessChange
                      }
                    />

                  </div>


                  <div className="onboarding-field">

                    <label htmlFor="currency">
                      Currency
                    </label>


                    <select
                      id="currency"
                      name="currency"
                      value={business.currency}
                      onChange={
                        handleBusinessChange
                      }
                    >

                      <option value="ZAR">
                        ZAR — South African Rand
                      </option>

                      <option value="USD">
                        USD — US Dollar
                      </option>

                      <option value="GBP">
                        GBP — British Pound
                      </option>

                      <option value="EUR">
                        EUR — Euro
                      </option>

                    </select>

                  </div>


                </div>

              </div>


              {error && (

                <div className="onboarding-error">
                  {error}
                </div>

              )}

            </div>

          )}


          {/* ==========================================
              STEP 2 — WHATSAPP
          ========================================== */}

          {currentStep === 2 && (

            <div className="onboarding-step">

              <div className="onboarding-step-header">

                <div className="onboarding-eyebrow">
                  STEP 2 OF 5
                </div>


                <h1>
                  Connect your WhatsApp
                </h1>


                <p>
                  AICA works where your customers
                  already are. Connect your business
                  WhatsApp and let your AI salesperson
                  handle the conversations.
                </p>

              </div>


              <div className="whatsapp-onboarding-card">


                <div className="whatsapp-icon-wrapper">

                  <svg
                    viewBox="0 0 48 48"
                    aria-hidden="true"
                    className="whatsapp-icon"
                  >

                    <path
                      d="M24 5.5C13.8 5.5 5.5 13.7 5.5 23.8c0 3.3.9 6.4 2.5 9.1L5.4 42.5l9.9-2.5c2.6 1.4 5.5 2.1 8.6 2.1 10.2 0 18.5-8.2 18.5-18.3S34.2 5.5 24 5.5Z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                    />

                    <path
                      d="M18.3 16.5c.5-.2 1-.1 1.3.5l1.7 3.8c.2.5.1 1-.3 1.4l-1.2 1.2c1.1 2.2 2.9 4 5.1 5.1l1.2-1.2c.4-.4.9-.5 1.4-.3l3.8 1.7c.6.3.8.8.5 1.3l-.8 1.5c-.4.8-1.2 1.3-2.1 1.3-2.8-.1-6.4-1.9-9.3-4.8-2.9-2.9-4.7-6.5-4.8-9.3 0-.9.5-1.7 1.3-2.1l1.5-.8Z"
                      fill="currentColor"
                    />

                  </svg>

                </div>


                <div className="whatsapp-onboarding-content">

                  {!whatsappConnected && (

                    <>

                      <div className="whatsapp-onboarding-label">
                        WhatsApp Business
                      </div>


                      <h2>
                        Connect the number your
                        customers already know
                      </h2>


                      <p>
                        Once connected, AICA can
                        communicate with customers,
                        answer product questions,
                        recommend products and
                        eventually complete sales
                        directly through WhatsApp.
                      </p>


                      <button
                        type="button"
                        className="whatsapp-connect-button"
                        onClick={
                          handleConnectWhatsApp
                        }
                        disabled={
                          connectingWhatsApp
                        }
                      >

                        {connectingWhatsApp
                          ? "Connecting..."
                          : "Connect WhatsApp"
                        }


                        {!connectingWhatsApp && (

                          <span>
                            →
                          </span>

                        )}

                      </button>


                      <div className="whatsapp-onboarding-note">

                        You can also connect WhatsApp
                        later from your AICA dashboard.

                      </div>

                    </>

                  )}


                  {whatsappConnected && (

                    <div className="whatsapp-connected-state">

                      <div className="whatsapp-connected-status">

                        <span className="whatsapp-status-dot" />

                        WhatsApp Connected

                      </div>


                      <h2>
                        Your WhatsApp is ready for AICA.
                      </h2>


                      <p>
                        Your business communication
                        channel is connected. AICA is
                        ready for the next step.
                      </p>


                      <div className="whatsapp-connected-detail">

                        <div className="whatsapp-connected-detail-icon">

                          <svg
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >

                            <path
                              d="M20 6 9 17l-5-5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />

                          </svg>

                        </div>


                        <div>

                          <strong>
                            Business WhatsApp
                          </strong>

                          <span>
                            Connected and ready
                          </span>

                        </div>

                      </div>

                    </div>

                  )}

                </div>

              </div>


              {error && (

                <div className="onboarding-error">
                  {error}
                </div>

              )}

            </div>

          )}


          {/* ==========================================
              STEP 3 — PRODUCTS
          ========================================== */}

          {currentStep === 3 && (

            <div className="onboarding-step">

              <div className="onboarding-step-header">

                <div className="onboarding-eyebrow">
                  STEP 3 OF 5
                </div>

                <h1>
                  Let's add your products
                </h1>

                <p>
                  Give AICA some products to work
                  with. You can always add more later
                  from your dashboard.
                </p>

              </div>


              <div className="onboarding-card onboarding-products-card">

                <div className="onboarding-products-header">

                  <div>

                    <h2>
                      Your first products
                    </h2>

                    <p>
                      Add the products you want AICA
                      to know about.
                    </p>

                  </div>


                  <button
                    type="button"
                    className="onboarding-add-product-button"
                    onClick={
                      openAddProduct
                    }
                  >

                    <span>
                      +
                    </span>

                    Add Product

                  </button>

                </div>


                {/* ==========================================
                    PRODUCT IMPORT OPTIONS
                ========================================== */}

                <div className="onboarding-product-import-options">

                  <button
                    type="button"
                    className="onboarding-product-import-card"
                    onClick={() =>
                      productFileInputRef.current?.click()
                    }
                  >

                    <div className="onboarding-product-import-icon">
                      ↑
                    </div>


                    <div className="onboarding-product-import-content">

                      <strong>
                        Import products
                      </strong>

                      <span>
                        Upload a CSV or Excel file
                      </span>

                    </div>


                    <div className="onboarding-product-import-arrow">
                      →
                    </div>

                  </button>


                  <button
                    type="button"
                    className="onboarding-product-import-card"
                    onClick={() => {
                      alert(
                        "Shopify connection coming next."
                      )
                    }}
                  >

                    <div className="onboarding-product-import-icon">
                      S
                    </div>


                    <div className="onboarding-product-import-content">

                      <strong>
                        Connect Shopify
                      </strong>

                      <span>
                        Sync your Shopify catalogue
                      </span>

                    </div>


                    <div className="onboarding-product-import-arrow">
                      →
                    </div>

                  </button>

                </div>


                {/* Hidden file input */}

                <input
                  ref={productFileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={
                    handleProductFileSelect
                  }
                  style={{
                    display: "none",
                  }}
                />


                {/* ==========================================
                    EMPTY STATE / PRODUCT LIST
                ========================================== */}

                {products.length === 0 ? (

                  <div className="onboarding-products-empty">

                    <div className="onboarding-products-empty-icon">
                      +
                    </div>


                    <h3>
                      No products added yet
                    </h3>


                    <p>
                      Add your first product or
                      skip this step and add your
                      catalogue later.
                    </p>


                    <button
                      type="button"
                      className="onboarding-empty-product-button"
                      onClick={
                        openAddProduct
                      }
                    >

                      Add your first product

                    </button>

                  </div>

                ) : (

                  <div className="onboarding-product-list">

                    {products.map(
                      (product, index) => (

                        <div
                          className="onboarding-product-row"
                          key={`${product.name}-${index}`}
                        >

                          <div className="onboarding-product-avatar">

                            {product.name
                              .trim()
                              .charAt(0)
                              .toUpperCase()}

                          </div>


                          <div className="onboarding-product-info">

                            <strong>
                              {product.name}
                            </strong>

                            <span>
                              {product.category ||
                                "Uncategorised"}

                              {product.sku
                                ? ` • ${product.sku}`
                                : ""}
                            </span>

                          </div>


                          <div className="onboarding-product-price">

                            R
                            {Number(
                              product.price
                            ).toLocaleString(
                              "en-ZA",
                              {
                                minimumFractionDigits: 2,
                              }
                            )}

                          </div>


                          <div className="onboarding-product-stock">

                            <span>
                              {product.stock_quantity}
                            </span>

                            in stock

                          </div>


                          <div className="onboarding-product-actions">

                            <button
                              type="button"
                              onClick={() =>
                                openEditProduct(
                                  index
                                )
                              }
                            >
                              Edit
                            </button>


                            <button
                              type="button"
                              onClick={() =>
                                removeProduct(
                                  index
                                )
                              }
                            >
                              Remove
                            </button>

                          </div>

                        </div>

                      )
                    )}

                  </div>

                )}

              </div>


              {/* ==========================================
                  ADD / EDIT PRODUCT MODAL
              ========================================== */}

              {showProductForm && (

                <div
                  className="onboarding-product-modal-overlay"
                  onMouseDown={(event) => {

                    if (
                      event.target ===
                      event.currentTarget
                    ) {

                      closeProductForm()

                    }

                  }}
                >

                  <div className="onboarding-product-modal">

                    <div className="onboarding-product-modal-header">

                      <div>

                        <div className="onboarding-eyebrow">
                          PRODUCT
                        </div>


                        <h2>
                          {editingProductIndex !== null
                            ? "Edit product"
                            : "Add product"}
                        </h2>


                        <p>
                          Add the basic information
                          AICA needs to sell this product.
                        </p>

                      </div>


                      <button
                        type="button"
                        className="onboarding-product-modal-close"
                        onClick={
                          closeProductForm
                        }
                      >
                        ×
                      </button>

                    </div>


                    <form
                      className="onboarding-product-form"
                      onSubmit={
                        handleSaveProduct
                      }
                    >

                      <div className="onboarding-product-form-grid">


                        <div className="onboarding-field full">

                          <label htmlFor="onboarding-product-name">
                            Product name *
                          </label>


                          <input
                            id="onboarding-product-name"
                            name="name"
                            type="text"
                            value={
                              productForm.name
                            }
                            onChange={
                              handleProductChange
                            }
                            placeholder="e.g. Nike Air Max 270"
                            autoFocus
                          />

                        </div>


                        <div className="onboarding-field">

                          <label htmlFor="onboarding-product-sku">
                            SKU
                          </label>


                          <input
                            id="onboarding-product-sku"
                            name="sku"
                            type="text"
                            value={
                              productForm.sku
                            }
                            onChange={
                              handleProductChange
                            }
                            placeholder="e.g. NKE-AM270"
                          />

                        </div>


                        <div className="onboarding-field">

                          <label htmlFor="onboarding-product-category">
                            Category
                          </label>


                          <input
                            id="onboarding-product-category"
                            name="category"
                            type="text"
                            value={
                              productForm.category
                            }
                            onChange={
                              handleProductChange
                            }
                            placeholder="e.g. Shoes"
                          />

                        </div>


                        <div className="onboarding-field">

                          <label htmlFor="onboarding-product-price">
                            Selling price *
                          </label>


                          <div className="onboarding-currency-input">

                            <span>
                              R
                            </span>


                            <input
                              id="onboarding-product-price"
                              name="price"
                              type="number"
                              min="0"
                              step="0.01"
                              value={
                                productForm.price
                              }
                              onChange={
                                handleProductChange
                              }
                              placeholder="0.00"
                            />

                          </div>

                        </div>


                        <div className="onboarding-field">

                          <label htmlFor="onboarding-product-cost">
                            Cost price
                          </label>


                          <div className="onboarding-currency-input">

                            <span>
                              R
                            </span>


                            <input
                              id="onboarding-product-cost"
                              name="cost_price"
                              type="number"
                              min="0"
                              step="0.01"
                              value={
                                productForm.cost_price
                              }
                              onChange={
                                handleProductChange
                              }
                              placeholder="0.00"
                            />

                          </div>

                        </div>


                        <div className="onboarding-field">

                          <label htmlFor="onboarding-product-stock">
                            Starting stock *
                          </label>


                          <input
                            id="onboarding-product-stock"
                            name="stock_quantity"
                            type="number"
                            min="0"
                            step="1"
                            value={
                              productForm.stock_quantity
                            }
                            onChange={
                              handleProductChange
                            }
                            placeholder="0"
                          />

                        </div>


                        <div className="onboarding-field">

                          <label htmlFor="onboarding-product-threshold">
                            Low stock threshold
                          </label>


                          <input
                            id="onboarding-product-threshold"
                            name="low_stock_threshold"
                            type="number"
                            min="0"
                            step="1"
                            value={
                              productForm.low_stock_threshold
                            }
                            onChange={
                              handleProductChange
                            }
                            placeholder="5"
                          />

                        </div>

                      </div>


                      <div className="onboarding-product-form-actions">

                        <button
                          type="button"
                          className="onboarding-product-cancel"
                          onClick={
                            closeProductForm
                          }
                        >
                          Cancel
                        </button>


                        <button
                          type="submit"
                          className="onboarding-product-save"
                        >

                          {editingProductIndex !== null
                            ? "Save Changes"
                            : "Add Product"}

                        </button>

                      </div>

                    </form>

                  </div>

                </div>

              )}


              {/* ==========================================
                  IMPORT PREVIEW MODAL
              ========================================== */}

              {showImportPreview && (

                <div
                  className="onboarding-product-modal-overlay"
                  onMouseDown={(event) => {

                    if (
                      event.target ===
                      event.currentTarget
                    ) {

                      setShowImportPreview(false)

                    }

                  }}
                >

                  <div className="onboarding-product-modal onboarding-import-preview-modal">

                    <div className="onboarding-product-modal-header">

                      <div>

                        <div className="onboarding-eyebrow">
                          PRODUCT IMPORT
                        </div>


                        <h2>
                          Review your products
                        </h2>


                        <p>

                          We found{" "}

                          <strong>
                            {
                              importedProducts.filter(
                                (product) =>
                                  !product.__invalid
                              ).length
                            }
                          </strong>{" "}

                          products in{" "}

                          <strong>
                            {importFileName}
                          </strong>.

                        </p>

                      </div>


                      <button
                        type="button"
                        className="onboarding-product-modal-close"
                        onClick={() =>
                          setShowImportPreview(false)
                        }
                      >
                        ×
                      </button>

                    </div>


                    <div className="onboarding-import-preview">

                      {importedProducts.map(
                        (product, index) => (

                          <div
                            className={
                              `onboarding-import-preview-row ${
                                product.__invalid
                                  ? "invalid"
                                  : ""
                              }`
                            }
                            key={`${product.name}-${index}`}
                          >

                            <div className="onboarding-product-avatar">

                              {product.name
                                .trim()
                                .charAt(0)
                                .toUpperCase()}

                            </div>


                            <div className="onboarding-product-info">

                              <strong>
                                {product.name}
                              </strong>

                              <span>
                                {product.category ||
                                  "Uncategorised"}

                                {product.sku
                                  ? ` • ${product.sku}`
                                  : ""}
                              </span>

                            </div>


                            {product.__invalid ? (

                              <div className="onboarding-import-error">

                                Row{" "}
                                {product.__row}
                                :{" "}
                                {product.__error}

                              </div>

                            ) : (

                              <>

                                <div className="onboarding-product-price">

                                  R
                                  {Number(
                                    product.price
                                  ).toLocaleString(
                                    "en-ZA",
                                    {
                                      minimumFractionDigits: 2,
                                    }
                                  )}

                                </div>


                                <div className="onboarding-product-stock">

                                  <span>
                                    {
                                      product.stock_quantity
                                    }
                                  </span>

                                  in stock

                                </div>

                              </>

                            )}

                          </div>

                        )
                      )}

                    </div>


                    <div className="onboarding-product-form-actions">

                      <button
                        type="button"
                        className="onboarding-product-cancel"
                        onClick={() => {

                          setShowImportPreview(false)

                          setImportedProducts([])

                          setImportFileName("")

                        }}
                      >
                        Cancel
                      </button>


                      <button
                        type="button"
                        className="onboarding-product-save"
                        onClick={() => {

                          const validProducts =
                            importedProducts.filter(
                              (product) =>
                                !product.__invalid
                            )


                          setProducts(
                            (previous) => [
                              ...previous,
                              ...validProducts,
                            ]
                          )


                          setShowImportPreview(false)

                          setImportedProducts([])

                          setImportFileName("")

                        }}
                      >

                        Import Products

                      </button>

                    </div>

                  </div>

                </div>

              )}


              {error && (

                <div className="onboarding-error">
                  {error}
                </div>

              )}

            </div>

          )}


          {/* ==========================================
              STEP 4 — AI SALESPERSON
          ========================================== */}

          {currentStep === 4 && (

            <div className="onboarding-step">

              <div className="onboarding-step-header">

                <div className="onboarding-eyebrow">
                  STEP 4 OF 5
                </div>


                <h1>
                  Meet your AI salesperson
                </h1>


                <p>
                  Give your AI salesperson a little
                  direction before it starts talking
                  to your customers.
                </p>

              </div>


              <div className="onboarding-card">

                <div className="onboarding-ai-form">


                  <div className="onboarding-ai-intro">

                    <div className="onboarding-ai-mark">
                      AI
                    </div>

                    <div>

                      <h2>
                        Configure your salesperson
                      </h2>

                      <p>
                        These settings can be changed
                        later from AI Configuration.
                      </p>

                    </div>

                  </div>


                  <div className="onboarding-form-grid">


                    <div className="onboarding-field">

                      <label htmlFor="ai-name">
                        AI salesperson name
                      </label>

                      <input
                        id="ai-name"
                        name="name"
                        type="text"
                        value={
                          aiSettings.name
                        }
                        onChange={
                          handleAIChange
                        }
                        placeholder="e.g. AICA"
                      />

                    </div>


                    <div className="onboarding-field">

                      <label htmlFor="ai-tone">
                        Communication style
                      </label>

                      <select
                        id="ai-tone"
                        name="tone"
                        value={
                          aiSettings.tone
                        }
                        onChange={
                          handleAIChange
                        }
                      >

                        <option value="professional">
                          Professional
                        </option>

                        <option value="friendly">
                          Friendly
                        </option>

                        <option value="casual">
                          Casual
                        </option>

                        <option value="enthusiastic">
                          Enthusiastic
                        </option>

                      </select>

                    </div>


                    <div className="onboarding-field full">

                      <label htmlFor="ai-greeting">
                        Opening greeting
                      </label>

                      <textarea
                        id="ai-greeting"
                        name="greeting"
                        rows="3"
                        value={
                          aiSettings.greeting
                        }
                        onChange={
                          handleAIChange
                        }
                        placeholder="How should your AI greet customers?"
                      />

                    </div>


                  </div>


                  <div className="onboarding-ai-permissions">

                    <div>

                      <strong>
                        What should your AI be able to do?
                      </strong>

                      <span>
                        You can change these permissions
                        later.
                      </span>

                    </div>


                    <label className="onboarding-toggle-row">

                      <span>

                        <strong>
                          Recommend products
                        </strong>

                        <small>
                          Suggest relevant products
                          to customers.
                        </small>

                      </span>

                      <input
                        type="checkbox"
                        name="allowRecommendations"
                        checked={
                          aiSettings.allowRecommendations
                        }
                        onChange={
                          handleAIChange
                        }
                      />

                    </label>


                    <label className="onboarding-toggle-row">

                      <span>

                        <strong>
                          Upsell customers
                        </strong>

                        <small>
                          Suggest upgrades and
                          complementary products.
                        </small>

                      </span>

                      <input
                        type="checkbox"
                        name="allowUpselling"
                        checked={
                          aiSettings.allowUpselling
                        }
                        onChange={
                          handleAIChange
                        }
                      />

                    </label>


                    <label className="onboarding-toggle-row">

                      <span>

                        <strong>
                          Take orders
                        </strong>

                        <small>
                          Allow AICA to help customers
                          place orders.
                        </small>

                      </span>

                      <input
                        type="checkbox"
                        name="allowOrders"
                        checked={
                          aiSettings.allowOrders
                        }
                        onChange={
                          handleAIChange
                        }
                      />

                    </label>

                  </div>

                </div>

              </div>


              {error && (

                <div className="onboarding-error">
                  {error}
                </div>

              )}

            </div>

          )}


          {/* ==========================================
              STEP 5 — GO LIVE
          ========================================== */}

          {currentStep === 5 && (

            <div className="onboarding-step">

              <div className="onboarding-step-header">

                <div className="onboarding-eyebrow">
                  STEP 5 OF 5
                </div>


                <h1>
                  You're ready to go
                </h1>


                <p>
                  Your AICA workspace is set up.
                  Here's a quick look at what's ready.
                </p>

              </div>


              <div className="onboarding-card onboarding-go-live-card">


                <div className="onboarding-success-mark">
                  ✓
                </div>


                <h2>
                  AICA is ready for your business.
                </h2>


                <p>
                  Your business information, WhatsApp
                  connection and AI salesperson setup
                  are ready to go.
                </p>


                <div className="onboarding-ready-list">


                  <div className="onboarding-ready-item">

                    <div>
                      ✓
                    </div>

                    <span>
                      Business setup complete
                    </span>

                  </div>


                  <div className="onboarding-ready-item">

                    <div>
                      ✓
                    </div>

                    <span>
                      WhatsApp connected
                    </span>

                  </div>


                  <div className="onboarding-ready-item">

                    <div>
                      ✓
                    </div>

                    <span>
                      {products.length > 0
                        ? `${products.length} product${products.length === 1 ? "" : "s"} added`
                        : "Products can be added from your dashboard"}
                    </span>

                  </div>


                  <div className="onboarding-ready-item">

                    <div>
                      ✓
                    </div>

                    <span>
                      AI salesperson configured
                    </span>

                  </div>


                </div>


                <div className="onboarding-go-live-message">

                  <strong>
                    Your 7-day free trial is active.
                  </strong>

                  <span>
                    You can now start building your
                    catalogue, managing customers and
                    getting AICA ready to sell.
                  </span>

                </div>

              </div>


              {error && (

                <div className="onboarding-error">
                  {error}
                </div>

              )}

            </div>

          )}

        </div>


        {/* ==============================
            FOOTER
        ============================== */}

        <div className="onboarding-footer">


          <button
            type="button"
            className="onboarding-skip"
            onClick={
              handleSkip
            }
            disabled={
              saving ||
              connectingWhatsApp
            }
          >

            Skip for now

          </button>


          <div className="onboarding-footer-actions">


            {currentStep > 1 && (

              <button
                type="button"
                className="onboarding-back"
                onClick={
                  handleBack
                }
                disabled={
                  saving ||
                  connectingWhatsApp
                }
              >

                Back

              </button>

            )}


            <button
              type="button"
              className="onboarding-continue"
              onClick={
                handleContinue
              }
              disabled={
                saving ||
                connectingWhatsApp
              }
            >

              {saving
                ? "Saving..."
                : currentStep === 5
                  ? "Go to dashboard"
                  : "Continue"
              }


              {!saving && (

                <span>
                  →
                </span>

              )}

            </button>


          </div>

        </div>


      </div>

    </div>
  )
}