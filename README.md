# FuzzyCraft Backend

A fuzzy logic-based craft recommendation system built with Node.js, Express, and MongoDB. The system uses fuzzy logic algorithms to recommend crafts based on user preferences including skill level, time availability, and budget.

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB (MongoDB Atlas)
- **Styling**: Tailwind CSS
- **Deployment**: Render.com

## Features

- Fuzzy logic recommendation engine
- User preference analysis (skill level, time, budget)
- Craft database management
- RESTful API endpoints
- MongoDB Atlas cloud database integration
- Production deployment on Render.com

## Prerequisites

- Node.js (v14 or higher)
- MongoDB Atlas account
- Git

## Installation

1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/fuzzycraft.git
cd fuzzycraft
```

2. Install dependencies
```bash
npm install
```

3. Create a `.env` file in the root directory
```env
MONGODB_URI=your_mongodb_atlas_connection_string
PORT=3000
NODE_ENV=development
```

4. Start the development server
```bash
npm start
```

The server will run on `http://localhost:3000`

## Project Structure

```
fuzzycraft/
├── models/          # MongoDB schemas
├── routes/          # API routes
├── controllers/     # Business logic
├── middleware/      # Custom middleware
├── public/          # Static files
├── views/           # EJS templates
├── config/          # Configuration files
├── .env             # Environment variables
├── app.js           # Express app setup
└── server.js        # Server entry point
```

## API Endpoints

### Craft Recommendations
- `GET /api/recommendations` - Get fuzzy logic recommendations
- `POST /api/preferences` - Submit user preferences

### Craft Management
- `GET /api/crafts` - Get all crafts
- `POST /api/crafts` - Add new craft
- `PUT /api/crafts/:id` - Update craft
- `DELETE /api/crafts/:id` - Delete craft

## Deployment

The application is deployed on Render.com with MongoDB Atlas as the database.

**Live URL**: [Add your Render.com URL here]

## Environment Variables

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `PORT` | Server port (default: 3000) |
| `NODE_ENV` | Environment (development/production) |

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## Contributors

<!-- Add contributors here -->
- **Jin** - Lead Developer
- [Add other contributors]

## License

This project is part of the BSIT Capstone Project at Nueva Ecija University of Science and Technology.

## Acknowledgments

- Nueva Ecija University of Science and Technology
- BSIT-4A Class
- Capstone Project Advisors

## Contact

For questions or support, please contact the development team.

---

**Note**: This is a capstone project developed for academic purposes.
