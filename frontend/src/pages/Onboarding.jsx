import { useState } from "react"
import { useNavigate } from "react-router-dom"


export default function Onboarding() {

  const navigate = useNavigate()

  const [currentStep, setCurrentStep] = useState(1)

  const [business, setBusiness] = useState({
    name: "",
    type: "",
    description: "",
    phone: "",
    email: "",
    country: "South Africa",
    currency: "ZAR",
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
  }


  const handleContinue = () => {

    if (currentStep < 5) {
      setCurrentStep(
        currentStep + 1
      )

      return
    }

    navigate("/app")
  }


  const handleBack = () => {

    if (currentStep > 1) {
      setCurrentStep(
        currentStep - 1
      )
    }
  }


  const handleSkip = () => {

    if (currentStep < 5) {
      setCurrentStep(
        currentStep + 1
      )

      return
    }

    navigate("/app")
  }


  return (
    <div className="onboarding-page">

      <div className="onboarding-background">
        <div className="onboarding-glow onboarding-glow-one"></div>
        <div className="onboarding-glow onboarding-glow-two"></div>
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


                {index < steps.length - 1 && (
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

                  {/* BUSINESS NAME */}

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


                  {/* BUSINESS TYPE */}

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


                  {/* COUNTRY */}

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


                  {/* DESCRIPTION */}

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


                  {/* PHONE */}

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


                  {/* EMAIL */}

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


                  {/* CURRENCY */}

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

            </div>

          )}


          {currentStep > 1 && (

            <div className="onboarding-step">

              <div className="onboarding-step-header">

                <div className="onboarding-eyebrow">
                  STEP {currentStep} OF 5
                </div>

                <h1>
                  Coming next
                </h1>

                <p>
                  We've built the onboarding flow.
                  This step will be activated next.
                </p>

              </div>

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
            onClick={handleSkip}
          >
            Skip for now
          </button>


          <div className="onboarding-footer-actions">

            {currentStep > 1 && (

              <button
                type="button"
                className="onboarding-back"
                onClick={handleBack}
              >
                Back
              </button>

            )}


            <button
              type="button"
              className="onboarding-continue"
              onClick={handleContinue}
            >

              {currentStep === 5
                ? "Go to dashboard"
                : "Continue"
              }

              <span>
                →
              </span>

            </button>

          </div>

        </div>

      </div>

    </div>
  )
}
