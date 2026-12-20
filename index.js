const express = require("express");
const bodyParser = require("body-parser");
const supabaseClient = require("@supabase/supabase-js");
const dotenv = require("dotenv");

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + "/public"));

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

app.get("/", (req, res) => {
  res.sendFile("public/index.html", { root: __dirname });
});

app.get("/api/pokemon/:name", async (req, res) => {
  const name = req.params.name.toLowerCase();

  console.log(`Attempting to get Pokemon: ${name}`);

  try {
    const response = await fetch(
      `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(name)}`,
    );

    if (!response.ok) {
      res.statusCode = response.status;
      res.json({
        message: "An error occurred when attempting to retrieve Pokemon",
      });
    } else {
      const data = await response.json();
      res.json(data);
    }
  } catch (error) {
    console.log(`Error: ${error}`);
    res.statusCode = 500;
    res.json({
      message: "An error occurred when connecting to PokeAPI",
    });
  }
});

app.get("/api/type/:name", async (req, res) => {
  const name = req.params.name.toLowerCase();

  console.log(`Attempting to get Type: ${name}`);

  try {
    const response = await fetch(
      `https://pokeapi.co/api/v2/type/${encodeURIComponent(name)}`,
    );

    if (!response.ok) {
      res.statusCode = response.status;
      res.json({
        message: "An error occurred when attempting to retrieve Type",
      });
    } else {
      const data = await response.json();
      res.json(data);
    }
  } catch (error) {
    console.log(`Error: ${error}`);
    res.statusCode = 500;
    res.json({
      message: "An error occurred when connecting to PokeAPI",
    });
  }
});

app.get("/api/species/:name", async (req, res) => {
  const name = req.params.name.toLowerCase();

  console.log(`Attempting to get Species: ${name}`);

  try {
    const response = await fetch(
      `https://pokeapi.co/api/v2/pokemon-species/${encodeURIComponent(name)}`,
    );

    if (!response.ok) {
      res.statusCode = response.status;
      res.json({
        message: "An error occurred when attempting to retrieve Species",
      });
    } else {
      const data = await response.json();
      res.json(data);
    }
  } catch (error) {
    console.log(`Error: ${error}`);
    res.statusCode = 500;
    res.json({
      message: "An error occurred when connecting to PokeAPI",
    });
  }
});

app.get("/api/teams", async (req, res) => {
  console.log("Attempting to get all Teams");

  const { data, error } = await supabase
    .from("teams")
    .select()
    .order("created_at", { ascending: false });

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: "An error occurred when attempting to retrieve your data",
    });
  } else {
    console.log(`Received Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.post("/api/teams", async (req, res) => {
  console.log("Attempting to add Team");
  console.log(`Request: ${JSON.stringify(req.body)}`);

  const teamName = req.body.team_name;
  const pokemon = req.body.pokemon;

  if (
    typeof teamName !== "string" ||
    teamName.trim() === "" ||
    teamName.length > 100
  ) {
    res.statusCode = 400;
    res.json({
      message: "Please enter a valid team name",
    });
    return;
  }

  if (!Array.isArray(pokemon) || pokemon.length < 1 || pokemon.length > 6) {
    res.statusCode = 400;
    res.json({
      message: "A team must contain between 1 and 6 Pokemon",
    });
    return;
  }

  for (const name of pokemon) {
    if (typeof name !== "string" || !/^[a-z0-9-]{1,100}$/.test(name)) {
      res.statusCode = 400;
      res.json({
        message: "Please enter valid Pokemon names",
      });
      return;
    }
  }

  const { data, error } = await supabase
    .from("teams")
    .insert([
      {
        team_name: teamName.trim(),
        pokemon: pokemon,
      },
    ])
    .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: "An error occurred when attempting to save your data",
    });
  } else {
    console.log(`Saved Data: ${JSON.stringify(data)}`);
    res.statusCode = 201;
    res.json(data);
  }
});

app.listen(port, () => {
  console.log(`App is available on port: ${port}`);
});
