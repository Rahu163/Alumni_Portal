const bcrypt = require("bcryptjs");
const User = require("../models/User");

class UserController {
  static async getProfile(req, res) {
    try {
      const user = await User.findById(req.user.id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found.",
        });
      }

      res.json({
        success: true,
        user,
      });
    } catch (error) {
      console.error("Get profile error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  static async updateProfile(req, res) {
    try {
      const { first_name, last_name, phone, current_position, company, bio } =
        req.body;

      // Validate required fields
      if (!first_name || !last_name) {
        return res.status(400).json({
          success: false,
          message: "First name and last name are required.",
        });
      }

      const updated = await User.updateProfile(req.user.id, {
        first_name,
        last_name,
        phone,
        current_position,
        company,
        bio,
      });

      if (!updated) {
        return res.status(400).json({
          success: false,
          message: "Failed to update profile.",
        });
      }

      // Get updated user
      const user = await User.findById(req.user.id);

      res.json({
        success: true,
        message: "Profile updated successfully!",
        user,
      });
    } catch (error) {
      console.error("Update profile error:", error);

      if (error.message === "User not found") {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  static async changePassword(req, res) {
    try {
      const { current_password, new_password, confirm_password } = req.body;

      // Validate input
      if (!current_password || !new_password || !confirm_password) {
        return res.status(400).json({
          success: false,
          message: "All password fields are required.",
        });
      }

      if (new_password !== confirm_password) {
        return res.status(400).json({
          success: false,
          message: "New password and confirmation do not match.",
        });
      }

      if (new_password.length < 6) {
        return res.status(400).json({
          success: false,
          message: "New password must be at least 6 characters long.",
        });
      }

      // Get user with password
      const user = await User.findByEmail(req.user.email);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found.",
        });
      }

      // Verify current password
      const validPassword = await bcrypt.compare(
        current_password,
        user.password
      );
      if (!validPassword) {
        return res.status(400).json({
          success: false,
          message: "Current password is incorrect.",
        });
      }

      // Update password
      const updated = await User.changePassword(req.user.id, new_password);

      if (!updated) {
        return res.status(400).json({
          success: false,
          message: "Failed to change password.",
        });
      }

      res.json({
        success: true,
        message: "Password changed successfully!",
      });
    } catch (error) {
      console.error("Change password error:", error);

      if (error.message.includes("Password must be")) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  static async getAllUsers(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;

      const result = await User.getAllUsers(page, limit);

      res.json({
        success: true,
        data: result.users,
        users: result.users,
        pagination: result.pagination,
      });
    } catch (error) {
      console.error("Get users error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  static async getAlumniBySchool(req, res) {
    try {
      const { schoolId } = req.params;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;

      const result = await User.getAlumniBySchool(schoolId, page, limit);

      res.json({
        success: true,
        alumni: result.alumni,
        pagination: result.pagination,
      });
    } catch (error) {
      console.error("Get alumni error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  static async getUserById(req, res) {
    try {
      const { id } = req.params;
      const user = await User.findById(id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found.",
        });
      }

      res.json({
        success: true,
        user,
      });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  static async updateUser(req, res) {
    try {
      const { id } = req.params;
      const { is_verified, is_admin } = req.body;

      console.log("Admin updating user:", {
        userId: id,
        is_verified,
        is_admin,
        adminUser: req.user.id,
      });

      // Validate input
      if (typeof is_verified !== "boolean" || typeof is_admin !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "is_verified and is_admin must be boolean values.",
        });
      }

      const updated = await User.updateUser(id, { is_verified, is_admin });

      console.log("Database update result:", updated);

      if (!updated) {
        return res.status(400).json({
          success: false,
          message: "Failed to update user.",
        });
      }

      res.json({
        success: true,
        message: "User updated successfully!",
      });
    } catch (error) {
      console.error("Update user error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  static async searchUsers(req, res) {
    try {
      const { q, page = 1, limit = 20 } = req.query;

      if (!q || q.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: "Search query must be at least 2 characters long.",
        });
      }

      const result = await User.searchUsers(
        q.trim(),
        parseInt(page),
        parseInt(limit)
      );

      res.json({
        success: true,
        users: result.users,
        pagination: result.pagination,
      });
    } catch (error) {
      console.error("Search users error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }
}

module.exports = UserController;
