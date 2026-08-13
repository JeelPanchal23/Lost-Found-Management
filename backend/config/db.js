const mysql = require('mysql2/promise');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

dotenv.config();

let pool = null;
let useFallback = false;

// Fallback memory store state
let memoryUsers = [
  {
    id: 1,
    name: 'Aarav Sharma',
    email: 'aarav.sharma@college.edu',
    phone: '+91 9876543210',
    password: '$2a$10$wN1rFv/F1z.h.m1rJ.14vO1.9S6N6LqfP9/w6N6LqfP9/w6N6LqfP',
    role: 'user',
    created_at: new Date('2026-08-10T10:00:00')
  },
  {
    id: 2,
    name: 'Priya Patel',
    email: 'priya.patel@college.edu',
    phone: '+91 9876543211',
    password: '$2a$10$wN1rFv/F1z.h.m1rJ.14vO1.9S6N6LqfP9/w6N6LqfP9/w6N6LqfP',
    role: 'user',
    created_at: new Date('2026-08-11T11:30:00')
  },
  {
    id: 3,
    name: 'Rohan Verma',
    email: 'rohan.verma@college.edu',
    phone: '+91 9876543212',
    password: '$2a$10$wN1rFv/F1z.h.m1rJ.14vO1.9S6N6LqfP9/w6N6LqfP9/w6N6LqfP',
    role: 'user',
    created_at: new Date('2026-08-12T09:15:00')
  },
  {
    id: 4,
    name: 'Campus Administrator',
    email: 'admin@college.edu',
    phone: '+91 9999900000',
    password: '$2a$10$8K1p/b9c7nJz5o5y5u5y5u5y5u5y5u5y5u5y5u5y5u5y5u5y5u5y5',
    role: 'admin',
    created_at: new Date('2026-08-01T08:00:00')
  }
];

let memoryItems = [
  {
    id: 1,
    user_id: 1,
    type: 'lost',
    item_name: 'Blue Dell XPS 15 Laptop',
    category: 'Electronics',
    description: 'Dark grey/blue Dell XPS 15 laptop with stickers on the top cover including a GitHub and React sticker.',
    location: 'Central Library 2nd Floor',
    date: '2026-08-10',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80',
    identifying_marks: 'GitHub & React stickers on cover',
    contact_info: 'Contact Aarav at 9876543210',
    status: 'active',
    approval_status: 'approved',
    created_at: new Date('2026-08-10T10:30:00')
  },
  {
    id: 2,
    user_id: 2,
    type: 'found',
    item_name: 'Black Leather Wallet',
    category: 'Accessories',
    description: 'Found a black genuine leather mens wallet containing a student identity card and some cash.',
    location: 'Student Union Cafeteria',
    date: '2026-08-11',
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&auto=format&fit=crop&q=80',
    identifying_marks: 'Initial initials R.V. written inside card slot',
    contact_info: 'Handed over to Cafeteria Desk / Call Priya',
    status: 'active',
    approval_status: 'approved',
    created_at: new Date('2026-08-11T12:00:00')
  },
  {
    id: 3,
    user_id: 3,
    type: 'lost',
    item_name: 'Samsung Galaxy S23 Ultra (Black)',
    category: 'Electronics',
    description: 'Black Samsung Galaxy S23 Ultra phone with a clear silicon protective case. Screen was locked.',
    location: 'Main Auditorium Hall B',
    date: '2026-08-12',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80',
    identifying_marks: 'Clear case with a slight scratch near camera module',
    contact_info: 'Rohan - 9876543212',
    status: 'active',
    approval_status: 'approved',
    created_at: new Date('2026-08-12T14:20:00')
  },
  {
    id: 4,
    user_id: 1,
    type: 'found',
    item_name: 'Samsung Black Smartphone',
    category: 'Electronics',
    description: 'Found a black Samsung mobile phone resting on row 4 seat near auditorium stage.',
    location: 'Main Auditorium Hall B',
    date: '2026-08-12',
    image: 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=600&auto=format&fit=crop&q=80',
    identifying_marks: 'Transparent silicone case',
    contact_info: 'Contact Campus Security Desk',
    status: 'active',
    approval_status: 'approved',
    created_at: new Date('2026-08-12T16:00:00')
  },
  {
    id: 5,
    user_id: 2,
    type: 'lost',
    item_name: 'Engineering Mathematics Vol 2 Textbook',
    category: 'Books',
    description: 'Hardcover textbook by H.K. Dass with handwritten study notes in blue ink on chapter 3.',
    location: 'Science Block Lab 102',
    date: '2026-08-09',
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
    identifying_marks: 'Name written on 1st page',
    contact_info: 'Priya Patel',
    status: 'resolved',
    approval_status: 'approved',
    created_at: new Date('2026-08-09T09:00:00')
  },
  {
    id: 6,
    user_id: 3,
    type: 'found',
    item_name: 'Keyring with 3 Brass Keys & Blue Fob',
    category: 'Keys',
    description: 'Set of 3 door keys attached to a blue rubber keyring fob labeled Room 204.',
    location: 'Sports Complex Basketball Court',
    date: '2026-08-13',
    image: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=600&auto=format&fit=crop&q=80',
    identifying_marks: 'Blue rubber fob with number 204',
    contact_info: 'Sports Office Desk',
    status: 'active',
    approval_status: 'approved',
    created_at: new Date('2026-08-13T11:00:00')
  },
  {
    id: 7,
    user_id: 1,
    type: 'lost',
    item_name: 'Sony Wireless Headphones (Black)',
    category: 'Electronics',
    description: 'Over-ear Sony WH-1000XM4 wireless noise cancelling headphones in black hard case.',
    location: 'Library 1st Floor Study Pod',
    date: '2026-08-13',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
    identifying_marks: 'Scratch on left ear cup',
    contact_info: 'Aarav - 9876543210',
    status: 'active',
    approval_status: 'pending',
    created_at: new Date('2026-08-13T12:30:00')
  }
];

let nextUserId = 5;
let nextItemId = 8;

const fallbackFilePath = path.join(__dirname, '..', 'data_store.json');

const saveFallbackStore = () => {
  try {
    fs.writeFileSync(
      fallbackFilePath,
      JSON.stringify({ users: memoryUsers, items: memoryItems, nextUserId, nextItemId }, null, 2),
      'utf8'
    );
  } catch (e) {
    console.error('Failed to save fallback store', e.message);
  }
};

saveFallbackStore();

const loadFallbackStore = () => {
  if (fs.existsSync(fallbackFilePath)) {
    try {
      const raw = fs.readFileSync(fallbackFilePath, 'utf8');
      const data = JSON.parse(raw);
      if (data.users) memoryUsers = data.users;
      if (data.items) memoryItems = data.items;
      if (data.nextUserId) nextUserId = data.nextUserId;
      if (data.nextItemId) nextItemId = data.nextItemId;
    } catch (e) {
      console.warn('Failed to load fallback store file', e.message);
    }
  }
};

loadFallbackStore();

const initDb = async () => {
  try {
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'lost_found_db',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      connectTimeout: 3000
    });

    const conn = await pool.getConnection();
    console.log('✅ Connected to MySQL Database successfully!');
    conn.release();
    useFallback = false;
  } catch (error) {
    console.warn(`⚠️ MySQL connection failed (${error.message}).`);
    console.warn('⚡ Fallback mode activated: Using persistent embedded data store.');
    useFallback = true;
  }
};

initDb();

const query = async (sql, params = []) => {
  if (!useFallback && pool) {
    try {
      const [rows] = await pool.execute(sql, params);
      return [rows];
    } catch (err) {
      console.warn('MySQL Execution Error, executing fallback:', err.message);
    }
  }

  const sqlTrimmed = sql.trim();
  const lowerSql = sqlTrimmed.toLowerCase();

  // SELECT Users
  if (lowerSql.startsWith('select') && lowerSql.includes('from users')) {
    let result = [...memoryUsers];
    if (lowerSql.includes('where email =') || lowerSql.includes('where email = ? or phone = ?')) {
      const email = params[0];
      const phone = params[1] || params[0];
      result = memoryUsers.filter(u => u.email === email || u.phone === phone);
    } else if (lowerSql.includes('where id =')) {
      const id = parseInt(params[0]);
      result = memoryUsers.filter(u => u.id === id);
    }
    return [result];
  }

  // UPDATE Users Profile
  if (lowerSql.startsWith('update users')) {
    const id = parseInt(params[params.length - 1]);
    const idx = memoryUsers.findIndex(u => u.id === id);
    if (idx !== -1) {
      if (params[0]) memoryUsers[idx].name = params[0];
      if (params[1]) memoryUsers[idx].email = params[1];
      if (params[2]) memoryUsers[idx].phone = params[2];
      if (params[3]) memoryUsers[idx].password = params[3];
      saveFallbackStore();
      return [{ affectedRows: 1 }];
    }
    return [{ affectedRows: 0 }];
  }

  // INSERT User
  if (lowerSql.startsWith('insert into users')) {
    const newUser = {
      id: nextUserId++,
      name: params[0],
      email: params[1],
      phone: params[2],
      password: params[3],
      role: params[4] || 'user',
      created_at: new Date()
    };
    memoryUsers.push(newUser);
    saveFallbackStore();
    return [{ insertId: newUser.id, affectedRows: 1 }];
  }

  // DELETE User
  if (lowerSql.startsWith('delete from users')) {
    const userId = parseInt(params[0]);
    const initLen = memoryUsers.length;
    memoryUsers = memoryUsers.filter(u => u.id !== userId);
    memoryItems = memoryItems.filter(i => i.user_id !== userId);
    saveFallbackStore();
    return [{ affectedRows: initLen - memoryUsers.length }];
  }

  // SELECT Items
  if (lowerSql.startsWith('select') && lowerSql.includes('from items')) {
    let list = memoryItems.map(item => {
      const reporter = memoryUsers.find(u => u.id === item.user_id);
      return {
        ...item,
        approval_status: item.approval_status || 'approved',
        reporter_name: reporter ? reporter.name : 'Campus User',
        reporter_email: reporter ? reporter.email : '',
        reporter_phone: reporter ? reporter.phone : ''
      };
    });

    if (lowerSql.includes('where i.id = ?') || lowerSql.includes('where items.id = ?') || lowerSql.includes('where id = ?')) {
      const id = parseInt(params[0]);
      const matched = list.filter(i => i.id === id);
      return [matched];
    }

    if (lowerSql.includes('where i.user_id = ?') || lowerSql.includes('where user_id = ?')) {
      const uid = parseInt(params[0]);
      list = list.filter(i => i.user_id === uid);
    }

    // Filter public listing by approval_status = 'approved' unless user is admin or owner
    if (!lowerSql.includes('select i.*, u.name as reporter_name') && !lowerSql.includes('where i.user_id = ?')) {
      if (params.includes('approved') || lowerSql.includes("approval_status = 'approved'")) {
        list = list.filter(i => i.approval_status === 'approved');
      }
    }

    if (lowerSql.includes("type = 'lost'") || params.includes('lost')) {
      list = list.filter(i => i.type === 'lost');
    } else if (lowerSql.includes("type = 'found'") || params.includes('found')) {
      list = list.filter(i => i.type === 'found');
    }

    const typeIdx = params.findIndex(p => p === 'lost' || p === 'found');
    if (typeIdx !== -1) {
      list = list.filter(i => i.type === params[typeIdx]);
    }

    const searchParam = params.find(p => typeof p === 'string' && p.startsWith('%') && p.endsWith('%'));
    if (searchParam) {
      const term = searchParam.replace(/%/g, '').toLowerCase();
      list = list.filter(i =>
        i.item_name.toLowerCase().includes(term) ||
        i.description.toLowerCase().includes(term) ||
        i.category.toLowerCase().includes(term) ||
        i.location.toLowerCase().includes(term)
      );
    }

    if (lowerSql.includes('order by date desc') || lowerSql.includes('order by created_at desc')) {
      list.sort((a, b) => new Date(b.created_at || b.date) - new Date(a.created_at || a.date));
    }

    return [list];
  }

  // INSERT Item
  if (lowerSql.startsWith('insert into items')) {
    const newItem = {
      id: nextItemId++,
      user_id: parseInt(params[0]),
      type: params[1],
      item_name: params[2],
      category: params[3],
      description: params[4],
      location: params[5],
      date: params[6],
      image: params[7] || null,
      identifying_marks: params[8] || null,
      contact_info: params[9] || null,
      status: 'active',
      approval_status: params[10] || 'pending',
      created_at: new Date()
    };
    memoryItems.unshift(newItem);
    saveFallbackStore();
    return [{ insertId: newItem.id, affectedRows: 1 }];
  }

  // UPDATE Item Approval Status (Admin Accept/Reject)
  if (lowerSql.startsWith('update items')) {
    if (lowerSql.includes('set approval_status = ?')) {
      const newApprovalStatus = params[0];
      const id = parseInt(params[1]);
      const idx = memoryItems.findIndex(i => i.id === id);
      if (idx !== -1) {
        memoryItems[idx].approval_status = newApprovalStatus;
        saveFallbackStore();
        return [{ affectedRows: 1 }];
      }
      return [{ affectedRows: 0 }];
    } else if (lowerSql.includes('set status = ?')) {
      const newStatus = params[0];
      const id = parseInt(params[1]);
      const userId = params[2] ? parseInt(params[2]) : null;
      const idx = memoryItems.findIndex(i => i.id === id && (!userId || i.user_id === userId));
      if (idx !== -1) {
        memoryItems[idx].status = newStatus;
        saveFallbackStore();
        return [{ affectedRows: 1 }];
      }
      return [{ affectedRows: 0 }];
    }
  }

  // DELETE Item
  if (lowerSql.startsWith('delete from items')) {
    const id = parseInt(params[0]);
    const userId = params[1] ? parseInt(params[1]) : null;
    const initLen = memoryItems.length;
    memoryItems = memoryItems.filter(i => !(i.id === id && (!userId || i.user_id === userId)));
    saveFallbackStore();
    return [{ affectedRows: initLen - memoryItems.length }];
  }

  return [[]];
};

module.exports = { query, isFallback: () => useFallback };
