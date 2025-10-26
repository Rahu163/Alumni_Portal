const Event = require('../models/Event');
const Registration = require('../models/Registration');

class EventController {
  static async getAllEvents(req, res) {
    try {
      const events = await Event.findAll(req.user.id);

      res.json({
        success: true,
        data: events,
        events: events
      });

    } catch (error) {
      console.error('Get events error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async getUpcomingEvents(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 20;
      const page = parseInt(req.query.page) || 1;
      
      const events = await Event.findUpcoming(limit, page, req.user.id);

      res.json({
        success: true,
        events: events
      });

    } catch (error) {
      console.error('Get upcoming events error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async getEventById(req, res) {
    try {
      const { id } = req.params;
      const event = await Event.findById(id, req.user.id);

      if (!event) {
        return res.status(404).json({
          success: false,
          message: 'Event not found.'
        });
      }

      res.json({
        success: true,
        event
      });

    } catch (error) {
      console.error('Get event error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async createEvent(req, res) {
    try {
      const { title, description, event_date, location, event_type, school_id } = req.body;

      const eventId = await Event.create({
        title,
        description,
        event_date,
        location,
        event_type,
        school_id,
        created_by: req.user.id
      });

      const event = await Event.findById(eventId);

      res.status(201).json({
        success: true,
        message: 'Event created successfully!',
        event
      });

    } catch (error) {
      console.error('Create event error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async registerForEvent(req, res) {
    try {
      const { id } = req.params;

      // Check if already registered
      const existingRegistration = await Registration.findByUserAndEvent(req.user.id, id);
      if (existingRegistration) {
        return res.status(400).json({
          success: false,
          message: 'Already registered for this event.'
        });
      }

      await Registration.create(id, req.user.id);

      res.json({
        success: true,
        message: 'Successfully registered for the event!'
      });

    } catch (error) {
      console.error('Register for event error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async cancelRegistration(req, res) {
    try {
      const { id } = req.params;

      const deleted = await Registration.delete(id, req.user.id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'Registration not found.'
        });
      }

      res.json({
        success: true,
        message: 'Registration cancelled successfully!'
      });

    } catch (error) {
      console.error('Cancel registration error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async deleteEvent(req, res) {
    try {
      const { id } = req.params;

      const deleted = await Event.delete(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'Event not found.'
        });
      }

      res.json({
        success: true,
        message: 'Event deleted successfully!'
      });

    } catch (error) {
      console.error('Delete event error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}

module.exports = EventController;