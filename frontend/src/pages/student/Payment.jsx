
import { useState } from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CreditCard,
  ShieldCheck,
  CheckCircle,
  Loader2,
} from "lucide-react";

import api from "../../services/api";
import "./Payment.css";

function Payment() {
  const { courseId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const course = location.state?.course;

  const [processing, setProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [error, setError] = useState("");

  if (!course) {
    return (
      <div className="payment-page">
        <h2>Course information not found</h2>
        <button onClick={() => navigate("/student/courses")}>
          Back to Courses
        </button>
      </div>
    );
  }

  const price = Number(course.price || 0);

  // DEMO PAYMENT PROCESS
  const handlePayment = async () => {
    try {
      setProcessing(true);
      setError("");

      // Demo payment simulation.
      // No real money is charged.
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Enroll student after demo payment
      await api.post("/enrollments", {
        courseId: courseId,
      });

      setPaymentSuccess(true);

      alert("Demo Payment Successful! You are enrolled in this course.");

      navigate("/student/my-learning", {
        replace: true,
      });

    } catch (err) {
      console.error("Demo payment/enrollment error:", err);

      setError(
        err.response?.data?.message ||
        "Payment or enrollment failed. Please try again."
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="payment-page">

      {/* Back Button */}
      <button
        className="payment-back-btn"
        onClick={() => navigate("/student/courses")}
      >
        <ArrowLeft size={18} />
        Back to Courses
      </button>

      <div className="payment-container">

        {/* Payment Header */}
        <div className="payment-header">
          <ShieldCheck size={35} />

          <h1>Secure Checkout</h1>

          <p>Complete your course enrollment</p>
        </div>

        {/* Course Details */}
        <div className="payment-course-card">

          {course.thumbnail && (
            <img
              src={course.thumbnail}
              alt={course.title}
            />
          )}

          <div>
            <h2>{course.title}</h2>

            <p>{course.description}</p>
          </div>

        </div>

        {/* Order Summary */}
        <div className="payment-summary">

          <h2>Order Summary</h2>

          <div className="payment-row">
            <span>Course Price</span>

            <strong>
              ₹{price.toLocaleString("en-IN")}
            </strong>
          </div>

          <div className="payment-row">
            <span>Discount</span>
            <strong>₹0</strong>
          </div>

          <hr />

          <div className="payment-row payment-total">
            <span>Total Amount</span>

            <strong>
              ₹{price.toLocaleString("en-IN")}
            </strong>
          </div>

        </div>

        {/* Payment Method */}
        <div className="payment-methods">

          <h2>
            <CreditCard size={22} />
            Payment Method
          </h2>

          <p>
            Demo Payment Mode
          </p>

          <p>
            This is a simulated payment for project demonstration.
          </p>

        </div>

        {/* Error Message */}
        {error && (
          <div className="payment-error">
            {error}
          </div>
        )}

        {/* Pay Button */}
        <button
          className="payment-submit-btn"
          onClick={handlePayment}
          disabled={processing || paymentSuccess}
        >

          {processing ? (
            <>
              <Loader2 size={20} className="payment-spinner" />
              Processing Payment...
            </>
          ) : paymentSuccess ? (
            <>
              <CheckCircle size={20} />
              Payment Successful
            </>
          ) : (
            `Pay ₹${price.toLocaleString("en-IN")}`
          )}

        </button>

        <p className="payment-demo-note">
          Demo payment only. No real money will be charged.
        </p>

      </div>
    </div>
  );
}

export default Payment;
