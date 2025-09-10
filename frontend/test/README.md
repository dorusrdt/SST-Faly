# JSON Server started on PORT :5000
Press CTRL-C to stop
Watching ./test/db.json...

♡⸜(˶˃ ᵕ ˂˶)⸝♡

## Index:
http://localhost:5000/

## Static files:
Serving ./public directory if it exists

## Endpoints:
http://localhost:5000/corporate
```js
  const res = await fetch("http://localhost:5000/corporate"); //GET
```
http://localhost:5000/users

```js
const res = await fetch(`http://localhost:5000/users`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    id: crypto.randomUUID(),
    name,
    password,
    role,
    corporateId,
    createAt: new Date().toISOString(),
    lastLogin: null,
  }), //To Register User
});

const res = await fetch(`http://localhost:5000/users/${userId}`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ password: newPassword }),
}); //To update password
```


http://localhost:5000/accidents
```js
const res = await fetch(`http://localhost:5000/accidents`);
```
http://localhost:5000/campagnes
```js
const res = await fetch(`http://localhost:5000/campagnes`);
```
http://localhost:5000/stats
```js
const res = await fetch(`http://localhost:5000/stats`);
```
