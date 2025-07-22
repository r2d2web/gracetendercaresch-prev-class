const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const app = express();
const PORT = 5000;

// Dummy user data
const users = {
  user1: {
    name: "David Ansong Kwakye",
    password: "1234",
    info: "David's dashboard info",
    image: "images/alice.png",
    showExtraDiv: true,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: ["images/1.jpg", "images/2.jpg", "images/3.jpg"],
      term2: ["images/4.jpg", "images/4.jpg"],
      term3: ["images/5.jpg", "images/6.jpg"]
    },
    customHTML: {
      term1: `
        <h2>TERMINAL REPORT</h2>
      <p><b>Student Name:</b> name | <!-- Removed index --> <b>Class:</b> class</p>
      <p><b>Attendance:</b> attendance | <b>Roll:</b> roll | <b>Term:</b> term | <b>Year:</b> year</p>
      <p><b>House:</b> house | <b>Position:</b> position | <b>Promoted To:</b> p</p>
      <p><b>Vacation Date:</b> v date | <b>Reopen Date:</b> r date</p>

      <table>
        <tr><th>Subject</th><th>Class Score (30%)</th><th>Exam Score (70%)</th><th>Total</th><th>Grade</th><th>Remarks</th><th>Teacher</th></tr><tr>
        <td>rme</td>
        <td>10</td>
        <td>10</td>
        <td>20</td>
        <td>F</td>
        <td>WEAK</td>
        <td>grace</td>
      </tr><tr>
        <td>subject</td>
        <td>10</td>
        <td>20</td>
        <td>30</td>
        <td>F</td>
        <td>WEAK</td>
        <td>teacher</td>
      </tr></table>
      <h4>Performance Analysis</h4>
      <p><b>Cumulated Score:</b> 50 | <b>Best Grade:</b> F | <b>Worst Grade:</b> F</p>
      <p><b>Interest:</b> interest | <b>Class Teacher's Remark:</b> remarks | <b>HOD's Remark:</b> bad</p>
    </div>
      `,
      term2: `<div class="announcement"><h3>Midterm Updates</h3><p>Be prepared for exams in Week 6.</p></div>`,
      term3: `<div class="announcement"><h3>Final Term Notice</h3><p>Submit all projects before July 28th.</p></div>`
    }
  },
  user2: {
    name: "Bob",
    password: "1234",
    info: "Bob's secret data",
    image: "images/bob.jpg",
    showExtraDiv: false,
    links: [],
    gallery: {
      term1: ["images/bob1.jpg"],
      term2: ["images/bob2.jpg"],
      term3: ["images/bob3.jpg"]
    },
    customHTML: {
      term1: `<div class="announcement"><h3>Hi Bob!</h3><p>Keep up with your reading.</p></div>`,
      term2: `<div class="announcement"><h3>Progress Review</h3><p>Check your performance reports.</p></div>`,
      term3: `<div class="announcement"><h3>Final Push</h3><p>Don't miss the graduation form deadline.</p></div>`
    }
  },
  602: {
    name: "Phillip Ahenkora",
    password: "0246387638",
    info: "Dashboard",
    image: "images/profiles/philip.jpg",
    showExtraDiv: false,
    links: [],
    gallery: {
      term1: ["images/bob1.jpg"],
      term2: ["images/bills/Phillip_____________________________________________________________.png"],
      term3: ["images/bills/Phillip_____________________________________________________________.png" , "images/reports/Phillip_____________________________________________________________ (1).png"]
    },
    customHTML: {
      term1: `<div class="announcement"><h3>Term 1 Note</h3><p>Focus on foundational concepts.</p></div>`,
      term2: `<h2>Ahenkorah Philip (Position: 1 out of 1)</h2>
        House: 2, Attendance: 67</p>
        <p>Cumulated Score: 530</p>
        <p>Best Grade: C, Worst Grade: F</p>
        <p>Promotion: -</p>
        <p>Teacher's Comment: Must Learn Harder</p>
        <p>Interest: Creative Arts</p>
        <p>HOD's Comment: Must Back up</p>
        <table>
          <thead>
            <tr>
              <th>Subject</th>
              <th>Class Score</th>
              <th>Exam Score</th>
              <th>Total</th>
              <th>Grade</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            
              <tr>
                <td>Creative Arts</td>
                <td>30</td>
                <td>39</td>
                <td>69</td>
                <td>C</td>
                <td>Good</td>
              </tr>
            
              <tr>
                <td>Science</td>
                <td>29</td>
                <td>15</td>
                <td>44</td>
                <td>E</td>
                <td>Below Average</td>
              </tr>
            
              <tr>
                <td>Math</td>
                <td>3</td>
                <td>12</td>
                <td>15</td>
                <td>F</td>
                <td>Weak</td>
              </tr>
            
              <tr>
                <td>Mental</td>
                <td>11</td>
                <td>15</td>
                <td>26</td>
                <td>F</td>
                <td>Weak</td>
              </tr>
            
              <tr>
                <td>RME</td>
                <td>14</td>
                <td>36</td>
                <td>50</td>
                <td>D</td>
                <td>Average</td>
              </tr>
            
              <tr>
                <td>English</td>
                <td>9</td>
                <td>37</td>
                <td>46</td>
                <td>E</td>
                <td>Below Average</td>
              </tr>
            
              <tr>
                <td>Reading</td>
                <td>15</td>
                <td>25</td>
                <td>40</td>
                <td>E</td>
                <td>Below Average</td>
              </tr>
            
              <tr>
                <td>Dictation</td>
                <td>12</td>
                <td>42</td>
                <td>54</td>
                <td>D</td>
                <td>Average</td>
              </tr>
            
              <tr>
                <td>Twi</td>
                <td>9</td>
                <td>35</td>
                <td>44</td>
                <td>E</td>
                <td>Below Average</td>
              </tr>
            
              <tr>
                <td>ICT</td>
                <td>15</td>
                <td>34</td>
                <td>49</td>
                <td>E</td>
                <td>Below Average</td>
              </tr>
            
              <tr>
                <td>History</td>
                <td>10</td>
                <td>41</td>
                <td>51</td>
                <td>D</td>
                <td>Average</td>
              </tr>
            
              <tr>
                <td>French</td>
                <td>18</td>
                <td>24</td>
                <td>42</td>
                <td>E</td>
                <td>Below Average</td>
              </tr>
            
              <tr>
                <td> </td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>F</td>
                <td>Weak</td>
              </tr>
            
          </tbody>
        </table>
      `,
      term3: `<div class="announcement"><h3>Term End</h3><p>Reports available soon.</p></div>`
    }
  }
};

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({ secret: 'secret-key', resave: false, saveUninitialized: true }));
app.use(express.static('public'));

// Login Handler
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = users[username];

  if (user && user.password === password) {
    req.session.user = username;
    res.redirect('/dashboard');
  } else {
    res.send('Invalid username or password');
  }
});

// Dashboard
app.get('/dashboard', (req, res) => {
  const username = req.session.user;
  if (!username || !users[username]) {
    return res.redirect('/login.html');
  }

  const user = users[username];
  const term = req.query.term || 'term2';
  const termGallery = user.gallery[term] || [];
  const customHTML = user.customHTML && user.customHTML[term] ? user.customHTML[term] : '';

  res.send(`
  <!DOCTYPE html>
  <html>
  <head>
    <title>Dashboard</title>
    <link rel="stylesheet" href="style.css">
    <link rel="icon" type="image/jpg" href="images/favicon.png">
    <style>
      .announcement {
        background-color: #eef;
        padding: 15px;
        margin-top: 20px;
        border-left: 5px solid #33a;
        border-radius: 8px;
      }
      .custom-html {
        margin-top: 20px;
      }
    </style>
  </head>
  <body>
    <div class="card">
      <img src="${user.image}" alt="${user.name}" class="profile-img">
      <h1><b>${user.name}</b></h1>
      <p>${user.info}</p>

      <div class="buttons">
        <a href="/dashboard?term=term1" class="${term === 'term1' ? 'active' : ''}">Term1</a>
        <a href="/dashboard?term=term2" class="${term === 'term2' ? 'active' : ''}">Term2</a>
        <a href="/dashboard?term=term3" class="${term === 'term3' ? 'active' : ''}">Term3</a>
      </div>

      <div class="gallery">
        ${
          termGallery.length > 0
            ? termGallery.map(img => `<img src="${img}" alt="Gallery Image">`).join('')
            : '<p>No images available for this term.</p>'
        }
      </div>

      <div class="custom-html">
        ${customHTML}
      </div>

      ${user.showExtraDiv ? `
        <div class="extra-section">
          <h3>Objective Exam</h3>
          <div class="link-buttons">
            ${
              user.links && user.links.length
              ? user.links.map(link => `
              <a href="${link.url}" class="btn" target="_blank">${link.label}</a>
              `).join('')
              : '<p>No links provided.</p>'
            }
          </div>
        </div>
      ` : ''}
    </div>
  </body>
  </html>
  `);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
