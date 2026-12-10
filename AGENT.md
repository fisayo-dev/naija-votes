# PROMPT

Project Name: naijavotes

I want you to create a simulation fo the voting system in Nigeria. You are going to start with the frontend. Fsirs off, scrap all the presedential and governorship
election cadidates information and their data (picture) ploticial party logo, etc. names, etc and their deputy governor and vice preseident. Then create a simple home
page with just a header, hero, faq and footer.

This project will have a page for thme to cast their vote they will use didit (sanbox for the verification). They are going to scan their voter's card then the vin or
id number than didt restores will be saved.

Styling: use the font in @frontend/public/fonts\ make the deisgn style look like this: https://tekcify.com/ and https://tokenaires.cc/ and https://opencircle.cc/

Come up with a nice logo. The signup is just goint o ask for their first name & last name & passwordand that all,
no email verification.

Primary color is green. Make white and light mode. border radius full, no shadow.

Avoid vibe-coded shit. Don't add any badge, eyebrow, section hint, unnecessary description.

This should have a very good ux

Look at the reference examples for design.

Technical specific rules: (Frontend and backend )
1. Structure code into respective folders, components, app, lib, utils, actions, types, controllers, services, repositories, configs, types, tests, routes, server, etc.
2. Write re-useable and optimize code for the best performance. Any route that returns a list should pagination with a maximum of 20. Then the frontend fetches the next page by inifite scroll.
3. For real-time data of the voting results; use socket.io (webscokets)
4. Backend: Node.js, Express, typescript, drizzle, neon db, sentry.io. Also write a github action that migrates all my schema & tables when I push to the main branch or merge to the main branch, if there is a chnage shaa, i am gonna have two db, one for development and one for produciton.
5. Never use drizzle sql`` commands. Use the inbuilt drizzle orm methods.
6. Frontend: Next.js, typescript, gsap, lenis, tailwindcss, shadcn ui, 
7. Fonts are in @frontend/public/fonts
8. Use huge icons for icons
8. Build the backend for the best security possible and optimize for the best performance.
9. Also enhnace seo of the fronted so a poll (presidential | gubernatorial) is shared. seo image & data tells them what its about. 