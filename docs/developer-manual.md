
# PokéLab Developer Manual

## Installation

1. Clone the GitHub repository.
2. Open the project folder in VS Code.
3. Make sure Node.js is installed.
4. Run npm install to install the dependencies.
5. Create a .env file in the root directory.
6. Add the Supabase environment variables:

   SUPABASE_URL=your_supabase_url
   SUPABASE_KEY=your_supabase_key

## Running the Application

Run `npm start` in the terminal.

Open http://localhost:3000 in your browser.

## Testing

The backend API endpoints were tested using Insomnia.
The frontend was tested manually by searching for Pokemon,
adding and removing Pokemon, analyzing teams, and saving
and loading teams.

## API Endpoints

 Method  Endpoint | Description 

 GET  /api/pokemon/:name  Retrieves Pokemon information 
 GET  /api/species/:name  Retrieves Pokemon descriptions 
 GET  /api/type/:name  Retrieves type damage relations 
 GET /api/teams  Retrieves saved teams from Supabase 
 POST  /api/teams  Saves a team to Supabase 

## Everything Used

- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- Supabase
- PokeAPI
- Chart.js
- SweetAlert2

## Known Bugs and Limitations

- Team analysis only considers Pokemon types, not abilities or moves.
- Duplicate Pokemon can be added to a team.
- Saved teams are shared between all users.
- API requests may take longer depending on the internet connection.
- Rapid team changes may cause overlapping analysis requests.

## Future Improvements

- Add individual user accounts.
- Allow users to edit and delete saved teams.
- Improve Pokemon search with autocomplete.
- Include abilities and moves in team analysis.
