const Registration = require('../models/Registration');

class RegistrationController {
  static async getMyRegistrations(req, res) {
    try {
      const registrations = await Registration.findByUser(req.user.id);

      res.json({
        success: true,
        data: registrations,
        registrations: registrations
      });

    } catch (error) {
      console.error('Get registrations error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}

module.exports = RegistrationController;