<<<<<<< HEAD

# DTest Platform

A comprehensive digital testing platform built with React and Node.js, designed for managing and conducting online assessments with role-based access control.

## 🚀 Features

### Admin Dashboard

- **User Management**: Create, edit, delete users and reset passwords
- **Test Management**: Create custom tests, assign to users, and assess submissions
- **Analytics**: Real-time dashboard with test statistics and user progress tracking
- **Overview**: System metrics, recent activities, and performance insights

### User Dashboard

- **Test Taking**: Interactive test interface with progress tracking
- **Progress Monitoring**: View test history, scores, and completion status
- **Assessment Results**: Detailed feedback with grades and recommendations
- **Level-based Testing**: Support for A1, A2, B1, B2 proficiency levels

### Core Features

- **Authentication**: Secure JWT-based login system
- **Role-based Access**: Admin and user roles with different permissions
- **Real-time Updates**: Live data synchronization across dashboards
- **Responsive Design**: Mobile-friendly interface with Tailwind CSS
- **Data Visualization**: Interactive charts and analytics using ECharts
- **Email Integration**: Automated notifications and communications

## 🛠️ Technology Stack

### Frontend

- **React 18** - Modern UI library with hooks
- **React Router DOM** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **ECharts** - Interactive data visualization
- **Axios** - HTTP client for API communication
- **Moment.js** - Date manipulation and formatting
- **FontAwesome** - Icon library

### Backend

- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **JWT** - JSON Web Token authentication
- **Bcrypt** - Password hashing
- **Joi** - Data validation
- **Nodemailer** - Email service integration
- **CORS** - Cross-origin resource sharing

### DevOps

- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Nginx** - Web server and reverse proxy

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v20 or higher)
- **Docker** and **Docker Compose**
- **Git**

## 🚀 Quick Start

### Using Docker (Recommended)

1. **Clone the repository**

   ```bash
   git clone https://github.com/belzir/dtest06.git
   cd dtest06
   ```

2. **Set up environment variables**

   Create `.env` file in the `Dtest-BE` directory:

   ```env
   PORT=5000
   MONGODB_URI=mongodb://mongo:27017/dtest
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRES_IN=7d
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   ```

3. **Start the application**

   ```bash
   docker-compose up --build
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - MongoDB: localhost:27018

### Manual Setup

#### Backend Setup

1. **Navigate to backend directory**

   ```bash
   cd Dtest-BE
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   Create `.env` file with the following:

   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/dtest
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRES_IN=7d
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   ```

4. **Start the backend server**
   ```bash
   npm run dev
   ```

#### Frontend Setup

1. **Navigate to frontend directory**

   ```bash
   cd Dtest-FE
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

## 📁 Project Structure

```
Dtest/
├── Dtest-BE/                 # Backend application
│   ├── src/
│   │   ├── app.js            # Main application file
│   │   ├── router.js         # API routes
│   │   ├── controller/       # Request handlers
│   │   ├── middleware/       # Custom middleware
│   │   ├── config/           # Configuration files
│   │   ├── utils/            # Utility functions
│   │   └── validation/       # Input validation schemas
│   ├── Dockerfile
│   └── package.json
├── Dtest-FE/                 # Frontend application
│   ├── src/
│   │   ├── App.js           # Main React component
│   │   ├── components/      # React components
│   │   │   ├── admin/       # Admin-specific components
│   │   │   ├── auth/        # Authentication components
│   │   │   ├── charts/      # Chart components
│   │   │   ├── dashboards/  # Dashboard components
│   │   │   └── layout/      # Layout components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── services/        # API service layer
│   │   ├── utils/           # Utility functions
│   │   └── constants/       # Application constants
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml        # Docker orchestration
└── README.md
```

## 🔧 Configuration

### Environment Variables

#### Backend (.env)

| Variable         | Description               | Default                           |
| ---------------- | ------------------------- | --------------------------------- |
| `PORT`           | Server port               | `5000`                            |
| `MONGODB_URI`    | MongoDB connection string | `mongodb://localhost:27017/dtest` |
| `JWT_SECRET`     | JWT signing secret        | Required                          |
| `JWT_EXPIRES_IN` | JWT expiration time       | `7d`                              |
| `EMAIL_HOST`     | SMTP server host          | Required                          |
| `EMAIL_PORT`     | SMTP server port          | `587`                             |
| `EMAIL_USER`     | Email username            | Required                          |
| `EMAIL_PASS`     | Email password            | Required                          |

## 🔐 Default Admin Account

After setting up the database, create an admin user:

```javascript
// Use MongoDB shell or create via API
{
  "name": "Admin User",
  "email": "admin@dtest.com",
  "password": "admin123", // Will be hashed
  "role": "admin"
}
```

## 📊 API Endpoints

### Authentication

- `POST /auth/login` - User login
- `POST /auth/logout` - User logout
- `GET /auth/verify` - Verify JWT token

### User Management

- `GET /users` - Get all users
- `POST /users` - Create new user
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user
- `POST /users/:id/reset-password` - Reset user password

### Test Management

- `GET /tests` - Get all tests
- `POST /tests` - Create new test
- `PUT /tests/:id` - Update test
- `DELETE /tests/:id` - Delete test
- `POST /tests/:id/submit` - Submit test response

### Analytics

- `GET /analytics` - Get system analytics
- `GET /analytics/user/:id` - Get user progress

## 🧪 Testing

### Running Tests

```bash
# Backend tests
cd Dtest-BE
npm test

# Frontend tests
cd Dtest-FE
npm test
```

## 🚀 Deployment

### Production Build

1. **Build frontend**

   ```bash
   cd Dtest-FE
   npm run build
   ```

2. **Deploy with Docker**
   ```bash
   docker-compose -f docker-compose.prod.yml up --build
   ```

### Environment Setup

- Set `NODE_ENV=production` in backend
- Configure production MongoDB instance
- Set up SSL certificates for HTTPS
- Configure email service credentials

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the ISC License.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/belzir/dtest06/issues) page
2. Create a new issue with detailed information
3. Contact the development team

## 🔄 Version History

- **v1.0.0** - Initial release with core functionality
  - User authentication and role management
  - Test creation and assignment
  - Analytics dashboard
  - Docker containerization

---

# **Built with ❤️ by the DTest Team**

# dtest06

> > > > > > > 1e5a3fd7adb3916f561d87fae0978f4b607b8c4d
