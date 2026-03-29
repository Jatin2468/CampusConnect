import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      minLength: [3, "Name should be minimum of length 3"],
      required: [true, "Name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      unique: true,
    },

    password: {
      type: String,
      minLength: [6, "Password should be minimum of length 6"],
      required: [true, "Password is required"],
      trim: true,
    },

    // ✅ Updated Departments
    department: {
      type: String,
      required: true,
      enum: [
        "CSE",
        "Design",
        "Mechanical",
        "Civil",
        "Electrical",
        "AI & Data Science",
        "Business Administration",
        "Commerce",
        "Management",
        "Architecture",
      ],
    },

    role: {
      type: String,
      trim: true,
      enum: ["student", "admin"],
      default: "student",
    },

    profileImageUrl: {
      type: String,
      trim: true,
      default: "",
    },

    events: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Event",
      },
    ],

    attendedEvents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Event",
      },
    ],

    followingClubs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Club",
      },
    ],

    adminAtClubs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Club",
      },
    ],

    isSubscribed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// 🔐 Hash password before saving
userSchema.pre("save", async function () {
  const user = this;

  if (!user.isModified("password")) {
    return;
  }

  user.password = await bcrypt.hash(user.password, 10);

  // Clean unnecessary fields based on role
  if (this.role !== "admin") {
    this.events = undefined;
    this.adminAtClubs = undefined;
  } else {
    this.attendedEvents = undefined;
  }
});

// 🔐 Remove sensitive fields from response
userSchema.set("toJSON", {
  versionKey: false,
  transform: function (doc, ret) {
    delete ret.password;

    if (ret.role === "student") {
      delete ret.events;
      delete ret.adminAtClubs;
    } else {
      delete ret.attendedEvents;
    }
  },
});

const User = mongoose.model("User", userSchema);

export default User;