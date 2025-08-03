Full-Stack Kanban Board - Development Documentation

<!--The vision and purpose -->

The aim of this project is to build a task management system that is comprehensive, powerful, and user-friendly, such that one's users and admins can:

• Register, sign in, and create Kanban boards for themselves
• Organize cards and columns collaboratively through drag and drop
• Admins can manage users and boards
• CRUD operations for both columns and cards
• Improvement on UX such as color-coded cards, renaming of columns, reloading of the board, etc.
• Secure role-based access with an intuitive GUI
• Language section buttons are available in the header for easy access

<!-- Technology Stack -->

Frontend: React+ Vite
Backend: Express (Nodejs)
Database: MongoDB
Styling: CSS Modules, Bootstrap
Auth: JWT & Role Check
Deployment: local
Versioning: GitHub
Language: React-i18nex

<!-- User Role and Permission -->

Visitor: can only see public login/register form
User: Full access to their own Kanban board (create/rename/delete columns, create/move/delete/choose color cards)
Admin: Manage all users and Boards through admin Panel

<!-- Authentication System -->

• Secure Login and Register forms utilizing form validation
• JWT token-based authentication
• localStorage to keep session token
• /me to check role and load personalized data
• Admin role verification goes through isAdmin flag in user document

<!-- Implemented Features -->

-User Registration: Register using email and password
-User Login:Login with form validation and JWT storag
-User Dashboard (Kanban Board):Add/remove/rename columns, add/move to another column / move with in column/delete color-coded cards
-Card Movement:Moving up/down in column or to other columns
-Admin Dashboard:An admin-only route: manage users and boards (delete/edit email)
-Column Menu Interaction::Rename, add cards, or delete columns with menu interactions
-Responsive Header: Logout and title display
-Board Data Reload: Auto-fetching of new board data after any CRUD operation
-Translation: Language of header and admin page change English to Finnish by click on en and fi

<!-- User Manual -->

1. Register and Login
   Register with a unique email and password.
   On login, the person is redirected according to his or her role: Admin → /AdminPage (You can assign isAdmin:true in MongoDb compass), User → /Board.
2. Kanban Board
   Add columns with unique titles.
   Click on menu (☰) from somewhere in the column to:
   Add a new card (Select a color).
   Rename a column.
   Click (×) to delete.

Card controls include:
Trash (🗑️): for deleting cards.
Up (↑): Moves the card one position up.
Down (↓): Moves the card one position down.
Move To…: Moves the card to a different column.
Double-click on the column name to rename and Click (×) to cancel rename.
Press Enter or click anywhere to confirm.
Click (×) delete.

3. Admin Panel
   Toggle between Users and Boards tab.
   Edit (✏️)/Delete (×) users.
   Delete any board created by a user.

<!--Prerequisites-->

- Node.js v18+
- MongoDB installed and running
- Git installed.

<!--Installation Guidelines-->

1. Cloning the repository:
   git clone https://github.com/ms-eshghi/Kanban-Board.git
   cd fullstack-kanban

2. Create .env file containing:

MONGO_URI=<your-mongodb-connection-string>
JWT_SECRET=<your-jwt-secret>

3. Installing dependencies:

npm install

4. Development:
   npm run dev

5. Go to http://localhost:3000/

<!-- AI Declaration -->

AI Declaration
I acknowledge the use of AI tools to support the development of this assignment. Specifically, I used OpenAI ChatGPT (GPT-4) to:
 Assisted with debugging and resolving programming errors
 Assist in structuring the assignment and enhancing the clarity and coherence of the text
 Provide feedback and suggestions on language and formatting this documentation and comments
 Suggested clear explanation and better naming conventions
