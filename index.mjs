import express from 'express';
import mysql from 'mysql2/promise';
import 'dotenv/config';

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({extended:true}));

//setting up database connection pool
const pool = mysql.createPool({
    host: process.env.MY_HOST,
    user: process.env.MY_USER,
    password: process.env.MY_PASS,
    database: process.env.MY_DB,
    connectionLimit: 10,
    waitForConnections: true
});

//routes
app.get('/', async (req, res) => {
    let authorSql = `SELECT authorId, firstName, lastName
                   FROM q_authors
                   ORDER BY lastName`;
    const [authorRows] = await pool.query(authorSql);

    let categorySql = `SELECT DISTINCT category
                       FROM q_quotes
                       ORDER BY category`;

    const [categoryRows] = await pool.query(categorySql);

    res.render('index', {"authors": authorRows, "categories": categoryRows, "currentPath": req.path});
});

app.get('/searchByKeyword', async (req, res) => {
    let userKeyword = req.query.keyword;
    let sql = `SELECT quote, authorId, firstName, lastName
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE quote LIKE ?`;
    let sqlParams = [`%${userKeyword}%`];
    const [rows] = await pool.query(sql,sqlParams);
    res.render("results", {"quotes": rows, "currentPath": req.path})
});

app.get('/searchByAuthor', async (req, res) => {
    let userAuthorId = req.query.authorId;
    let sql = `SELECT quote, authorId, firstName, lastName
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE authorId = ?`;
    let sqlParams = [userAuthorId];
    const [rows] = await pool.query(sql,sqlParams);
    res.render("results", {"quotes": rows, "currentPath": req.path})
});

app.get('/searchByCategory', async (req, res) => {
    let userCategory = req.query.category;
    let sql = `SELECT quote, authorId, firstName, lastName
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE category = ?`;
    let sqlParams = [userCategory];
    const [rows] = await pool.query(sql,sqlParams);
    res.render("results", {"quotes": rows, "currentPath": req.path})
});

app.get('/searchByLikes', async (req, res) => {
    let userMin = req.query.minLikes;
    let userMax = req.query.maxLikes;

    let sql = `SELECT quote, authorId, firstName, lastName, likes
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE likes BETWEEN ? AND ?`;

    let sqlParams = [`${userMin}`, `${userMax}`];
    const [rows] = await pool.query(sql,sqlParams);
    res.render("results", {"quotes": rows, "currentPath": req.path})
});

app.get('/api/author/:id', async (req, res) => {
    let authorId = req.params.id;
    let sql = `SELECT *
            FROM q_authors
            WHERE authorId = ?`;
    let [rows] = await pool.query(sql, [authorId]);
    res.send(rows)
});


app.get("/dbTest", async(req, res) => {
   try {
        const [rows] = await pool.query("SELECT CURDATE()");
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});//dbTest

app.listen(process.env.PORT || 3000, ()=>{
    console.log("Express server running")
})