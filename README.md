# Alumni Portal - Multi-School Platform

A full-stack web application for managing alumni connections, events, and networking across multiple educational institutions with role-based access for alumni and administrators.

## Features

**Alumni Portal**: Event registrations, profile management, alumni directory, news feed  
**Admin Dashboard**: User management, event coordination, content management, analytics  
**Secure Authentication**: JWT-based authentication with role-based access control  
**Multi-School Support**: Unified platform for multiple educational institutions

## Tech Stack

**Frontend**: HTML5, CSS3, JavaScript, Bootstrap 5, Font Awesome  
**Backend**: Node.js, Express.js, MySQL, JWT, bcryptjs, express-validator

## Database Tables

### Core Tables

- **users** - Alumni user accounts and profiles
- **schools** - Educational institutions data
- **events** - Alumni events and gatherings
- **news** - News articles and announcements
- **event_registrations** - Event registration records

### Views

- **event_registrations_view** - Event registration details with user and event information
- **alumni_directory_view** - Verified alumni directory for networking

## Quick Start

1. Clone the repository
2. Install backend dependencies: `cd backend && npm install`
3. Setup database and configure environment variables
4. Initialize database: `node utils/setupDatabase.js`
5. Start server: `npm start`
6. Open frontend in browser: Navigate to `frontend/` directory

## Default Admin Login

**Email**: admin@alumni.com  
**Password**: **\***

**Security**: bcryptjs - Password hashing and security

## API Endpoints

### Authentication

`POST /api/auth/register` - User registration  
`POST /api/auth/login` - User login

### User Routes

`GET /api/users/profile` - Get user profile  
`PUT /api/users/profile` - Update profile  
`PUT /api/users/change-password` - Change password  
`GET /api/users/search` - Search users  
`GET /api/users/school/:schoolId` - Get alumni by school

### Event Routes

`GET /api/events` - Get all events  
`GET /api/events/upcoming` - Get upcoming events  
`GET /api/events/:id` - Get event details  
`POST /api/events/create` - Create event (Admin only)  
`POST /api/events/:id/register` - Register for event  
`DELETE /api/events/:id/register` - Cancel registration  
`DELETE /api/events/:id` - Delete event (Admin only)

### News Routes

`GET /api/news` - Get all news  
`GET /api/news/latest` - Get latest news  
`GET /api/news/:id` - Get news details  
`POST /api/news/create` - Create news (Admin only)  
`DELETE /api/news/:id` - Delete news (Admin only)

### Registration Routes

`GET /api/registrations/my-registrations` - Get user's event registrations

### Admin Routes

`GET /api/users` - Get all users (Admin only)  
`PUT /api/users/:id` - Update user (Admin only)  
`GET /api/admin/analytics` - Platform analytics

## Future Enhancements

- Email notifications for event reminders and updates
- File upload for profile pictures and documents
- Advanced alumni search with professional filters
- Real-time chat and messaging system
- Mobile application development
- Payment integration for paid events
- Advanced analytics and reporting dashboard
- Multi-language support
- API documentation with Swagger

## Learning Outcomes

- Full-stack development with modern web technologies
- RESTful API design and implementation
- Database design with MySQL and relationship management
- Authentication and authorization with JWT
- Role-based access control implementation
- Frontend development with JavaScript and Bootstrap
- Input validation and security best practices
- Multi-tenant architecture for multiple schools
