# tsars_vintage_guitars
A vintage guitar shop selling the tsars of classic guitars


## Project Goal
the goal of this project was to create the following functionality
practicing user creation, login, logout and authentication
practice with cart functionality

Method	      Route	                Purpose
POST	DONE---/api/auth/register	        Register
POST	DONE---/api/auth/login	            Login
POST	DONE---/api/auth/logout	            Logout
GET	    DONE---/api/products	            All products
GET	    DONE---/api/products/brand/:brand	Brand filter
GET	    /api/cart	                View cart
POST	/api/cart/items	            Add to cart
PATCH	/api/cart/items/:id	        Update quantity
DELETE	/api/cart/items/:id	        Remove from cart
POST	/api/orders	                Simulated checkout
GET	    DONE---/api/orders/:id	            Order confirmation

query params -----   
     1. search by model where it matches LIKE %what user types%
     2. order by year high to low or low to high
     3. order by price high to low or low to high
     4. order by brand
*/

### Other Practice Points
This was my first project using express.js with typescript
I also wanted to get practice realistic product filtering
    using path params and query params