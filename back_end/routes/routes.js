const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const { pool } = require("../dbConfig");
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const { v4: uuidv4 } = require('uuid');

//Registration
router.post("/register", async (req, res) => {
  // Destructure the req.body (firstname, lastname, cin, phone, email, password)
  const { firstname, lastname, pseudoname, cin, email, phone, password, confirmpass } = req.body;

  try {
    // Check if user exists
    const user = await pool.query('SELECT * FROM "KycUsers" WHERE email = $1 OR cin = $2 OR phone = $3', [
      email,
      cin,
      phone
    ]);

    if (user.rows.length > 0) {
      return res.json({ status: 400, message: "User already exists" });
    }

    if (!firstname || !lastname || !pseudoname || !cin || !email || !phone || !password || !confirmpass) {
      return res.json({ status: 400, message: "Please enter all fields" });
    }

    if (password !== confirmpass) {
      return res.json({ status: 400, message: "Passwords do not match" });
    } else if (password.length < 8) {
      return res.json({ status: 400, message: "Password should contain at least 8 characters" });
    } else if (!/[A-Z]/.test(password)) {
      return res.json({ status: 400, message: "Password should contain at least one uppercase letter" });
    } else if (!/\d/.test(password)) {
      return res.json({ status: 400, message: "Password should contain at least one number" });
    } else if (!/[!@#$%^&*]/.test(password)) {
      return res.json({ status: 400, message: "Password should contain at least one special character", });
    }

    // Bcrypt the user password
    const salt = await bcrypt.genSalt(10);
    const bcryptPassword = await bcrypt.hash(password, salt);

    // Generate verification code
    const verificationCode = uuidv4();

    // Store the user information in cookies
    res.cookie('user', {
      firstname: firstname,
      lastname: lastname,
      pseudoname: pseudoname,
      cin: cin,
      email: email,
      phone: phone,
      password: bcryptPassword,
      verificationCode: verificationCode
    }, { maxAge: 3600000 }); //The cookie has an expiration time of 1 hour

    // Create a transporter using Nodemailer (configure with your email service provider)
    const transporter = nodemailer.createTransport({
      service: 'Gmail',
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD
      },
    });

    // Compose the email message
    const mailOptions = {
      from: process.env.EMAIL_USERNAME,
      to: email,
      subject: 'Email Verification',
      text: `Your verification code is: ${verificationCode}`,
    };

    // Send the verification email
    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error(error);
        return res.json({ status: 400, message: "Failed to send verification email" });
      } else {
        return res.json({ status: 200, message: "Verification email sent" });
      }
    });
  } catch (err) {
    console.error(err.message);
    return res.status(500).send("Server Error");
  }
});

//Email confirmation
router.post("/verify-email", async (req, res) => {
  const { verificationCode } = req.body;

  // Retrieve the user information from cookies
  const user = req.cookies.user;

  if (!user) {
    return res.status(401).send({
      message: 'unauthenticated'
    });
  }

  try {
    // Check if the provided verification code matches the stored verification code
    if (verificationCode !== user.verificationCode) {
      console.log(user.verificationCode);
      return res.json({ status: 400, message: "Invalid verification code" });
    }

    // Insert the user information into the database
    const newUser = await pool.query(
      `INSERT INTO "KycUsers" (firstname, lastname, pseudoname, cin, email, phone, password)
      VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [user.firstname, user.lastname, user.pseudoname, user.cin, user.email, user.phone, user.password]
    );

    // Clear the user information from cookies
    res.clearCookie('user');

    //4. give the jwt token
    const token = jwt.sign({ id: newUser.rows[0].id }, process.env.jwtSecret)

    return res
      .cookie("access_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
      })
      .json({ status: 200, message: "Signup successfully" });

  } catch (err) {
    console.error(err.message);
    return res.status(500).send("Server Error");
  }
});

//Login
router.post("/login", async (req, res) => {
  //1. destructure the req.body
  const { email, password } = req.body;
  try {
    //2. check if user does'nt exist (if not then throw err)
    const user = await pool.query('SELECT * from "KycUsers" WHERE email = $1',
      [email]
    );
    if (user.rows.length === 0) {
      return res.json({ status: 400, message: "Invalid Credential" });
    }
    if (user.rows.length > 0) {
      //3. check if incomming password is the same in db
      console.log({
        bodypass: password,
        upass: user.rows[0].password
      });
      const validPassword = await bcrypt.compare(
        password,
        user.rows[0].password
      );
      if (!validPassword) {
        //return res.status(401).json("password incorrect!");
        return res.json({ status: 400, message: "password incorrect!" });
      }

      //4. give the jwt token
      const token = jwt.sign({ id: user.rows[0].id }, process.env.jwtSecret)

      return res
        .cookie("access_token", token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
        })
        .json({ status: 200, message: "Logged in successfully" });

    }
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

//Registration with google and metamask
////Register the google and the metamask and check if they exist or not
router.post("/google/wallet", async (req, res) => {
  //1. destructure the req.body ( password)
  const { googleName, email, walletName } = req.body;

  let newUser; // declare newUser variable before the conditional block

  try {
    if (walletName) {
      const walletExists = await pool.query(
        `SELECT * FROM "KycUsers" WHERE walletname = $1`,
        [walletName]
      );
      if (walletExists.rows.length > 0) {
        return res.json({ status: 400, message: "Wallet name already exists, please login" });
      }
      //4. enter the new password in db
      newUser = await pool.query(
        `INSERT INTO "KycUsers" (walletname)
                VALUES ($1) RETURNING *`,
        [walletName]
      );

      //5. generate JWT token and set cookie
      const token = jwt.sign({ id: newUser.rows[0].id }, process.env.jwtSecret);

      res.cookie("access_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
      })
        .json({
          status: 200,
          message: "Successfully connected your wallet",
          user: newUser.rows[0],
        });

    } else if (email && googleName) {
      // Check if the Google name exists in the database
      const userExists = await pool.query(
        `SELECT * FROM "KycUsers" WHERE email = $1 OR googlename = $2`,
        [email, googleName]
      );
      if (userExists.rows.length > 0) {
        return res.json({ status: 400, message: "This google account already exists, please login" });
      }
      //4. enter the new password in db
      newUser = await pool.query(
        `INSERT INTO "KycUsers" (email, googlename)
                VALUES ($1, $2) RETURNING *`,
        [email, googleName]
      );

      //5. generate JWT token and set cookie
      const token = jwt.sign({ id: newUser.rows[0].id }, process.env.jwtSecret);

      res.cookie("access_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
      })
        .json({
          status: 200,
          message: "Successfully connected your google account",
          user: newUser.rows[0],
        });
    }
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

////The password Registration with google and metamask
router.post("/password", async (req, res) => {
  //2. destructure password and confirmpass from inputs state
  const { password, confirmpass } = req.body;
  const cookie = req.cookies.access_token;

  const claims = jwt.verify(cookie, process.env.jwtSecret);

  if (!claims) {
    return res.status(401).send({
      message: 'unauthenticated'
    });
  }

  let newUser; // declare newUser variable before the conditional block

  try {

    const user = await pool.query(
      'SELECT * FROM "KycUsers" WHERE id = $1',
      [claims.id]
    );

    if (!user.rows[0]) {
      return res.json({ status: 400, message: 'User not found' });
    }

    if (!password || !confirmpass) {
      return res.json({ status: 400, message: "Please enter all fields" });
    } else {
      if (password !== confirmpass) {
        return res.json({ status: 400, message: "Passwords do not match" });
      } else if (password.length < 8) {
        return res.json({ status: 400, message: "Password should contain at least 8 characters" });
      } else if (!/[A-Z]/.test(password)) {
        return res.json({ status: 400, message: "Password should contain at least one uppercase letter" });
      } else if (!/\d/.test(password)) {
        return res.json({ status: 400, message: "Password should contain at least one number" });
      } else if (!/[!@#$%^&*]/.test(password)) {
        return res.json({ status: 400, message: "Password should contain at least one special character", });
      }
      else {
        //3. Bcrypt the user password
        const salt = await bcrypt.genSalt(10);
        const bcryptPassword = await bcrypt.hash(password, salt);

        //4. enter the new password in db
        newUser = await pool.query(
          `UPDATE "KycUsers" SET password = $1 WHERE id = $2 RETURNING *`,
          [bcryptPassword, claims.id]
        );

        //5. generate JWT token and set cookie
        const token = jwt.sign({ id: newUser.rows[0].id }, process.env.jwtSecret);

        res.cookie("access_token", token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
        })
          .json({
            status: 200,
            message: "The password is successfully registered",
            user: newUser.rows[0],
          });
      }
    }
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

//Login with google and metamask
router.post("/google/login", async (req, res) => {
  //1. destructure the req.body
  const { googleName, email } = req.body;
  try {
    //2. check if user doesn't exist (if not then throw error)
    const user = await pool.query('SELECT * from "KycUsers" WHERE email = $1', [email]);
    if (user.rows.length === 0) {
      return res.json({ status: 400, message: "The email you're trying to login with is not registered, Please signUp" });
    }

    //3. check if the googleName matches
    if (user.rows[0].googlename !== googleName) {
      return res.json({ status: 400, message: "Google name doesn't match with the registered email" });
    }

    //4. generate the JWT token
    const token = jwt.sign({ id: user.rows[0].id }, process.env.jwtSecret);

    //5. set the token as a cookie and return the response
    return res.cookie("access_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    }).json({
      status: 200,
      message: "Logged in successfully",
      user: user.rows[0],
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

//Login with metamask
router.post("/metamask/login", async (req, res) => {
  //1. destructure the req.body
  const { walletName } = req.body;
  try {
    //2. check if user exists
    const user = await pool.query('SELECT * from "KycUsers" WHERE walletname = $1', [walletName]);
    if (user.rows.length === 0) {
      return res.json({ status: 400, message: "This wallet is not registered, Please signUp" });
    }

    if (walletName !== user.rows[0].walletname) {
      return res.json({ status: 400, message: "the wallet name doesn't match with the registered one" });
    }
    //3. give the jwt token
    const token = jwt.sign({ id: user.rows[0].id }, process.env.jwtSecret);
    return res.cookie("access_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    })
      .json({
        status: 200,
        message: "You connected your wallet successfully",
        user: user.rows[0],
      });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});


router.get("/user", async (req, res) => {
  try {
    const cookie = req.cookies.access_token

    const claims = jwt.verify(cookie, process.env.jwtSecret)

    if (!claims) {
      return res.status(401).send({
        message: 'unauthenticated'
      })
    }
    const user = await pool.query(
      'SELECT * FROM "KycUsers" WHERE id = $1',
      [claims.id]
    );
    res.json(user.rows);
  } catch (e) {
    return res.status(401).send({
      message: 'unauthenticated'
    })
  }
})

router.get('/logout', (req, res) => {
  return res
    .clearCookie("access_token")
    .status(200)
    .json({ message: "Successfully logged out" });
})

{/* Update user*/ }
router.put('/update', async (req, res) => {
  const { firstname, lastname, cin, email, phone } = req.body;
  const cookie = req.cookies.access_token;

  const claims = jwt.verify(cookie, process.env.jwtSecret);

  if (!claims) {
    return res.status(401).send({
      message: 'unauthenticated'
    });
  }

  try {
    // Check if the user exists in the database
    const user = await pool.query(
      'SELECT * FROM "KycUsers" WHERE id = $1',
      [claims.id]
    );

    if (!user.rows[0]) {
      return res.json({ status: 400, message: 'User not found' });
    }

    const { email: prevEmail, phone: prevPhone, cin: prevCin } = user.rows[0];

    // Check if email, phone, or cin have been changed
    const emailChanged = email && email !== prevEmail;
    const phoneChanged = phone && phone !== prevPhone;
    const cinChanged = cin && cin !== prevCin;

    // Check if email already exists in the database
    if (emailChanged) {
      const emailExists = await pool.query(
        'SELECT * FROM "KycUsers" WHERE email = $1',
        [email]
      );
      if (emailExists.rows.length > 0 && emailExists.rows[0].id !== claims.id) {
        return res.json({ status: 400, message: 'Email already exists' });
      }
    }

    // Check if phone already exists in the database
    if (phoneChanged) {
      const phoneExists = await pool.query(
        'SELECT * FROM "KycUsers" WHERE phone = $1',
        [phone]
      );
      if (phoneExists.rows.length > 0 && phoneExists.rows[0].id !== claims.id) {
        return res.json({ status: 400, message: 'Phone already exists' });
      }
    }

    // Check if cin already exists in the database
    if (cinChanged) {
      const cinExists = await pool.query(
        'SELECT * FROM "KycUsers" WHERE cin = $1',
        [cin]
      );
      if (cinExists.rows.length > 0 && cinExists.rows[0].id !== claims.id) {
        return res.json({ status: 400, message: 'CIN already exists' });
      }
    }

    const sql = 'UPDATE "KycUsers" SET firstname= $1, lastname= $2, cin= $3, email= $4, phone= $5 WHERE id= $6';
    const values = [firstname, lastname, cinChanged ? cin : prevCin, emailChanged ? email : prevEmail, phoneChanged ? phone : prevPhone, claims.id];

    pool.query(sql, values, (err, result) => {
      if (err) return res.json({ status: 500, message: "Internal server error" });
      return res.json({ status: 200, message: "Changes registered successfully" });
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, message: 'Internal server error' });
  }
});


module.exports = router;