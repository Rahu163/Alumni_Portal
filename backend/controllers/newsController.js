const News = require('../models/News');

class NewsController {
  static async getAllNews(req, res) {
    try {
      const news = await News.findAll();

      res.json({
        success: true,
        data: news,
        news: news
      });

    } catch (error) {
      console.error('Get news error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async getLatestNews(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 15;
      const page = parseInt(req.query.page) || 1;
      
      const news = await News.findLatest(limit, page);

      res.json({
        success: true,
        news: news
      });

    } catch (error) {
      console.error('Get latest news error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async getNewsById(req, res) {
    try {
      const { id } = req.params;
      const news = await News.findById(id);

      if (!news) {
        return res.status(404).json({
          success: false,
          message: 'News article not found.'
        });
      }

      res.json({
        success: true,
        news
      });

    } catch (error) {
      console.error('Get news error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async createNews(req, res) {
    try {
      const { title, content, category, school_id } = req.body;

      const newsId = await News.create({
        title,
        content,
        category,
        author_id: req.user.id,
        school_id
      });

      const news = await News.findById(newsId);

      res.status(201).json({
        success: true,
        message: 'News article published successfully!',
        news
      });

    } catch (error) {
      console.error('Create news error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async deleteNews(req, res) {
    try {
      const { id } = req.params;

      const deleted = await News.delete(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'News article not found.'
        });
      }

      res.json({
        success: true,
        message: 'News article deleted successfully!'
      });

    } catch (error) {
      console.error('Delete news error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}

module.exports = NewsController;