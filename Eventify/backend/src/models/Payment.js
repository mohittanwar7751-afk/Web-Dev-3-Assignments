
import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    amount: {
      type: Number,
      required: true
    },

    razorpayOrderId: {
      type: String,
      unique: true,
      sparse: true
    },

    razorpayPaymentId: {
      type: String,
      default: ""
    },

    status: {
      type: String,
      enum: ["created", "paid", "failed", "refunded"],
      default: "created"
    }
  },
  { timestamps: true }
);

export default mongoose.model("Payment", paymentSchema);
