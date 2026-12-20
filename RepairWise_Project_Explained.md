# RepairWise --- Project Implementation & Demo Guide

> **Purpose:** Help a team member who did not build the project
> understand what RepairWise is, what has been implemented, what remains
> limited, and how to explain each part of the demo.
>
> **Accuracy note:** This guide reflects the project state and
> development decisions available to the team at handoff. It is a
> practical implementation summary, not a claim that every planned
> feature is production-ready. Where a feature is partial or depends on
> an external service, that limitation is stated.

------------------------------------------------------------------------

## 1. RepairWise in one minute

RepairWise is a product-repairability assistant. A user can submit a
product for assessment and receive information intended to help them
decide whether repairing it is a sensible option, rather than
immediately replacing it.

The project brings together:

-   A web interface for submitting and reviewing assessments.
-   A backend API that coordinates assessment requests and supporting
    services.
-   A computer-vision component that contributes product/damage
    recognition.
-   AI-assisted assessment content.
-   Shopping-related lookup for replacement-part availability.
-   Map/location-related functionality intended to help users find
    repair services.
-   Assessment history and supporting marketplace/repair-shop screens.

**The central idea:** make repair a more visible and practical choice.
If users can understand a product's condition, explore whether parts may
be available, and find repair support, they may be less likely to
discard an item unnecessarily.

### Suggested explanation

"RepairWise helps users make a more informed repair-versus-replace
decision. It combines visual input, an AI-assisted assessment, and
supporting information such as parts availability and repair-service
discovery. The goal is to reduce avoidable electronic and product waste
by making repair options easier to evaluate."

------------------------------------------------------------------------

## 2. The problem and why it matters

Many people replace products because diagnosing a fault, finding a
suitable part, or locating a repair service is inconvenient. A product
that could potentially be repaired may therefore become waste.

RepairWise targets the information gap between **noticing a problem**
and **knowing what to do next**.

### How our solution helps

-   **Understand the product issue:** visual analysis can provide an
    initial signal about the submitted product or visible damage.
-   **Make a more informed decision:** an assessment can organize
    relevant information instead of leaving the user to research
    everything separately.
-   **Explore parts availability:** shopping lookup can help establish
    whether relevant replacement-part listings appear to exist.
-   **Find repair support:** map/location functionality is intended to
    help users discover nearby repair options.
-   **Keep a record:** assessment history makes previous checks easier
    to revisit.

### Be precise about impact

RepairWise is designed to *support* waste reduction. The prototype does
not, by itself, prove that a specific quantity of waste has been
prevented. Measuring real-world impact would require usage data, repair
outcomes, and evidence that products were repaired instead of discarded.

------------------------------------------------------------------------

## 3. What has been built

### 3.1 Frontend web application

The frontend was built with **React, TypeScript, Vite, and Tailwind
CSS**.

The application includes the following main areas:

  ------------------------------------------------------------------------
  Screen / area           What it is for           How to explain its
                                                   value
  ----------------------- ------------------------ -----------------------
  Overview                Main entry point and     Gives users a starting
                          project summary          point and communicates
                                                   the purpose of
                                                   RepairWise.

  Assess Product          Product assessment       Lets the user provide
                          workflow                 product information and
                                                   submit an assessment.

  Assessment Results      Displays the returned    Brings the system's
                          assessment               findings together in
                                                   one place.

  Parts Marketplace       Shopping/parts-related   Helps users explore
                          area                     whether replacement
                                                   parts may be available.

  Repair Shops            Repair-service discovery Supports the next step
                          area                     of finding help to
                                                   carry out a repair.

  Assessment History      Previous assessment      Makes earlier checks
                          records                  easier to revisit.

  About                   Project information      Explains the purpose
                                                   and approach behind
                                                   RepairWise.

  404 / not-found         Handles unknown routes   Provides a predictable
                                                   response when a page
                                                   cannot be found.
  ------------------------------------------------------------------------

The history feature uses browser `localStorage` for persistence on that
browser. It is not the same as a server-side account history shared
across devices.

**Demo talking points**

-   "The interface is organized around the user's journey: submit a
    product, review the assessment, and explore repair options."
-   "The separate marketplace and repair-shop areas make the next steps
    visible rather than ending at a diagnosis."
-   "History helps a user return to previous assessments on the same
    browser."

### 3.2 Backend API

The backend is built with **FastAPI** and acts as the coordination layer
between the frontend and the assessment/integration services.

Its role is to receive requests from the web application, invoke the
relevant processing or external-service components, and return
structured data for the frontend to display.

**Why this matters**

-   The frontend does not need to contain all assessment logic.
-   API routes provide a defined interface between the user experience
    and backend services.
-   Individual components can be developed or replaced without
    redesigning the whole interface.

**Demo talking points**

-   "The backend connects the user-facing application to the processing
    and external-service layers."
-   "The frontend sends an assessment request to the API and renders the
    response it receives."
-   "This separation gives the project a structure that can be extended
    beyond a single-page mock-up."

### 3.3 Computer-vision component

A computer-vision model/service was developed and connected to the
backend workflow. It is intended to analyze submitted product imagery
and contribute visual recognition or damage-related information to the
assessment.

**How it helps**

-   Reduces dependence on the user describing every visible issue in
    words.
-   Adds an image-based input to the assessment process.
-   Provides a foundation for more detailed visual inspection in future
    versions.

**What to say carefully**

The presence of a computer-vision component does not mean it can
diagnose every product, every fault, or hidden internal damage. Image
quality, supported product categories, training data, and model
performance all affect results. Treat its output as an initial
assessment signal, not a certified technical diagnosis.

**Demo talking points**

-   "The image is not just displayed; it is passed into a
    computer-vision component that contributes information to the
    backend assessment."
-   "Visual analysis can help identify visible issues, while further
    testing or a technician may still be needed to confirm the
    underlying fault."

### 3.4 AI-assisted assessment

The backend includes an AI-processing step intended to turn available
product and visual information into a more readable assessment.

The development process showed that AI processing can return partial
results when processing does not complete. The frontend/backend flow
therefore needs to treat incomplete responses carefully rather than
implying that every assessment section was successfully generated.

**How it helps**

-   Organizes technical information into a user-facing explanation.
-   Can help users understand the assessment and possible next steps.
-   Makes the result more approachable than raw model/API output.

**Important limitation**

An AI-generated assessment is advisory. It should not be described as a
guaranteed diagnosis, a certified repair instruction, or proof that a
repair is safe. A qualified repair professional should verify important
decisions.

**Demo talking points**

-   "The AI layer helps translate the information gathered by the system
    into an understandable assessment."
-   "The result depends on the information and services available for
    that request. If processing is incomplete, the application should
    identify that rather than presenting missing information as a
    confirmed result."

### 3.5 Shopping / replacement-part lookup

A shopping-search integration was added to support checking for relevant
replacement-part listings.

**What this feature means**

-   The system can query a shopping/search provider for matching
    listings.
-   The presence of matching listings can be used as an availability
    signal.
-   This can support the user's investigation into whether a replacement
    part may be obtainable.

**What it does not prove**

-   A search result does not prove that the part is compatible with the
    exact product model.
-   A listing being found does not guarantee stock, seller reliability,
    price stability, or delivery.
-   No matching result does not prove that a part is impossible to
    obtain; search terms, provider coverage, and regional availability
    can affect results.

**Demo talking points**

-   "The shopping integration is intended to reduce the effort of
    checking whether replacement parts can be found."
-   "Search availability is a useful signal, not a compatibility
    guarantee."
-   "The user should verify the exact model, part number, seller, and
    current availability before purchasing."

**Be accurate in the demo:** If the current screen only uses the lookup
result to indicate whether parts appear to be available, say exactly
that. Do not claim that RepairWise has a fully functioning e-commerce
checkout or independently verifies every product listing.

### 3.6 Maps and repair-service discovery

A maps/location integration was prepared to support repair-shop
discovery.

**How it helps**

-   Connects the repairability assessment to a practical next step.
-   Helps users look for repair support instead of defaulting to
    replacement.
-   Provides a path toward location-aware service discovery.

**Limitations to communicate**

Map results depend on the provider, API configuration, location
permissions, search coverage, and the information available for local
businesses. A map listing is not an endorsement or verification of a
repair shop's quality.

**Demo talking points**

-   "A repair recommendation is more useful when the user can also
    explore where to get the work done."
-   "The maps integration is intended to bridge the gap between deciding
    to repair and finding a service provider."
-   "Users should confirm opening hours, services, and reputation
    directly with the provider."

### 3.7 Assessment history

The frontend stores assessment history in browser `localStorage`.

**How it helps**

-   Users can revisit previous assessments on the same browser.
-   It makes the prototype feel like a continuing tool rather than a
    one-time form.
-   It provides a simple history mechanism without requiring a complete
    user-account system.

**Limitation:** local browser storage is device- and browser-specific.
Clearing browser data can remove it, and it does not provide
synchronized multi-device history.

------------------------------------------------------------------------

## 4. End-to-end user journey

A simple way to explain the system is to follow one assessment:

1.  **Open RepairWise.** The user lands on the overview screen.
2.  **Submit a product.** The user opens Assess Product and supplies the
    requested product information and image.
3.  **Backend receives the request.** The frontend communicates with the
    FastAPI backend.
4.  **Visual processing contributes information.** The computer-vision
    component processes the image as part of the assessment flow.
5.  **AI-assisted processing prepares an explanation.** The backend uses
    the available information and AI processing to prepare assessment
    content.
6.  **Supporting lookups help explore next steps.** Shopping lookup can
    check for replacement-part listings; maps functionality supports
    repair-service discovery.
7.  **Results are displayed.** The frontend presents the response in the
    Assessment Results area.
8.  **History can be revisited.** The browser stores assessment history
    locally.

### One-sentence architecture explanation

"The React frontend collects the user's input and displays the result;
the FastAPI backend coordinates the computer-vision, AI, and external
lookup services, then returns data to the frontend."

------------------------------------------------------------------------

## 5. What was achieved and what remains incomplete

The following distinction is important: **implemented in the prototype**
does not automatically mean **production-ready**.

  -----------------------------------------------------------------------
  Area                    Project status at       Honest description
                          handoff                 
  ----------------------- ----------------------- -----------------------
  React web frontend      Implemented             Main pages and
                                                  user-facing workflow
                                                  are present.

  FastAPI backend         Implemented as the API  Handles the backend
                          layer                   side of the prototype
                                                  workflow.

  Frontend/backend        Integrated for the demo The web application
  connection              workflow                communicates with the
                                                  backend.

  Computer vision         Component developed and Contributes image-based
                          connected to the        information; accuracy
                          backend                 and coverage are not
                                                  guaranteed.

  AI assessment           Integrated into the     Can provide assessment
                          assessment flow, with   content, but processing
                          partial-response        may be incomplete for
                          limitations observed    some requests.
                          during development      

  Shopping lookup         Integration configured  Search results are
                          for parts-related       signals; compatibility
                          search/availability     and purchase
                          checks                  availability require
                                                  user verification.

  Maps integration        Integration/patch       Real results depend on
                          prepared for            valid provider
                          repair-service          configuration,
                          discovery               permissions, and
                                                  service coverage.

  Assessment history      Implemented using       Local to the browser;
                          browser `localStorage`  not cloud-synced.

  Native Android APK      Not completed as part   The deliverable is
                          of the final demo path  demonstrated as a web
                                                  application, not a
                                                  verified native Android
                                                  release.

  Production deployment   Not established by the  Do not claim production
                          available handoff       hosting, uptime, or
                          information             public availability
                                                  unless a live
                                                  deployment is
                                                  separately verified.

  Production-grade        Not established         More testing,
  validation                                      monitoring, security
                                                  review, and real-world
                                                  evaluation are needed.
  -----------------------------------------------------------------------

### Known constraints and work not completed to production standard

-   **AI completeness:** an earlier test returned a partial assessment,
    with a warning that AI processing may not have completed. Do not
    promise that every AI section always appears.
-   **Shopping semantics:** the integration supports searching/checking
    for matching listings; it does not independently certify part
    compatibility or complete a purchase.
-   **Maps reliability:** live repair-shop discovery depends on correct
    API credentials/configuration and provider coverage.
-   **History:** browser-local storage is not a user-account database.
-   **Computer-vision reliability:** model performance across different
    products, lighting, angles, and damage types needs broader
    evaluation.
-   **Native app packaging:** the team chose a web-app demo rather than
    completing and validating an APK.
-   **Scale and security:** production use would require stronger
    validation, secrets management, rate limiting, monitoring, privacy
    review, and robust error handling.

Do not describe an item as "not achieved" if it is visibly working in
the demo. Equally, do not upgrade a prototype integration into a
production claim.

------------------------------------------------------------------------

## 6. How RepairWise addresses Arbiter Hacks V1

Arbiter Hacks V1 has two separate tracks. The **General Track** accepts
projects across any domain. The **Theme Track --- Rethinking Waste**
focuses on solutions whose primary purpose is reducing, sorting, or
recycling waste. The organizers explicitly emphasize that waste impact
must be central to a Theme Track project, not merely added as a label.

RepairWise has a clear connection to the waste theme because it aims to
help people consider repair before replacement.

### The waste problem we target

Products that may still be repairable can be discarded when people
cannot easily understand the problem, locate a replacement part, or find
repair support. This contributes to avoidable waste and the loss of
useful materials and product value.

### Our proposed contribution

RepairWise brings several decision-support steps into one workflow:

-   Image-based analysis contributes information about the product's
    visible condition.
-   AI-assisted assessment helps explain the available information.
-   Parts lookup helps users investigate whether replacement components
    may be available.
-   Repair-service discovery helps users explore where a repair could be
    carried out.

Together, these features are intended to lower the information and
discovery barriers that can push people toward replacement.

### How to measure impact in a future real-world deployment

The prototype does not yet establish measured waste reduction. A
deployed version could track:

-   Number of assessments completed.
-   Number of users who report choosing repair instead of replacement.
-   Number of repairs completed after using the platform.
-   Estimated product mass kept in use rather than discarded.
-   Parts searches that lead to verified repairs.
-   User-reported repair cost compared with replacement cost.

These measurements would help establish whether RepairWise changes real
decisions and reduces waste.

### Connecting to the judging criteria

The official Devpost brief lists separate rubrics for each track.

**General Track** - Technical execution --- 35 points. - Innovation and
originality --- 25 points. - Completeness and polish --- 25 points. -
Presentation and demo clarity --- 15 points.

**Theme Track --- Rethinking Waste** - Impact on the waste problem ---
35 points. - Technical execution --- 25 points. - Feasibility --- 20
points. - Presentation and demo clarity --- 20 points.

If presenting in the Theme Track, make the repair-before-replacement
impact the central story. Explain how each technical component supports
that outcome. Do not rely on generic claims about sustainability without
showing the user journey and explaining how repair becomes easier.

------------------------------------------------------------------------

## 7. Talking points for each demo section

Use these as speaking notes. Adapt them to what is actually visible and
working in the recorded demo.

### A. Overview / Home

**What to show:** the landing page and the main purpose of RepairWise.

**What to say:** - "RepairWise is designed to help users explore repair
before replacing a product." - "The challenge is not only identifying a
fault; it is also finding understandable information, parts, and repair
support." - "The application brings those steps together in one
workflow."

**Problem solved:** users often face fragmented information when
deciding whether to repair or replace.

### B. Assess Product

**What to show:** the assessment form and product/image submission.

**What to say:** - "This is where the user starts an assessment by
providing product details and an image." - "The image gives the
computer-vision component visual information to work with." - "The
backend coordinates the processing rather than putting all the logic in
the browser."

**Problem solved:** makes the first step of investigating a product
issue more accessible.

### C. Computer-vision / Processing

**What to show:** the processing flow or the resulting visual-analysis
information, if exposed in the interface.

**What to say:** - "The submitted image is passed through the
computer-vision component." - "This adds visual information to the
assessment and can help identify visible issues." - "It is an initial
aid, not a replacement for a full technician inspection."

**Problem solved:** reduces the amount of information a user must
provide manually and adds image-based evidence.

### D. Assessment Results

**What to show:** the returned result and the information actually
populated.

**What to say:** - "The backend combines the available assessment
information and returns it to the frontend." - "The AI-assisted layer is
intended to make the result easier to understand." - "The result should
be interpreted as decision support; uncertain or incomplete findings
need verification."

**Problem solved:** helps users move from an unclear product issue
toward an informed next step.

### E. Parts Marketplace / Shopping lookup

**What to show:** the parts-related page or the availability/search
indication that is currently implemented.

**What to say:** - "Repair is more practical when the user can
investigate whether a replacement part is available." - "The shopping
integration checks for matching listings through a search provider." -
"A search match is not a guarantee of compatibility, stock, or seller
reliability; the exact part must be verified."

**Problem solved:** reduces the effort involved in beginning a
replacement-parts search.

**Do not say:** "We sell the parts," "we guarantee compatibility," or
"we confirm the item is in stock" unless those functions are genuinely
implemented and verified.

### F. Repair Shops / Maps

**What to show:** the repair-shop screen and map/location results if
they load successfully.

**What to say:** - "Finding a possible repair option is the next step
after deciding that repair is worth exploring." - "The maps integration
is intended to help users discover repair services." - "Users should
confirm the shop's services and availability directly."

**Problem solved:** connects information about repairability to a
practical route toward getting a product repaired.

### G. Assessment History

**What to show:** saved assessment entries.

**What to say:** - "The application keeps a local record of previous
assessments in the browser." - "This helps users revisit earlier
checks." - "For this prototype, history is browser-local rather than
synchronized through user accounts."

**Problem solved:** gives users continuity when using the tool again.

### H. About / Closing

**What to show:** the About page or final project screen.

**What to say:** - "RepairWise is a decision-support prototype built
around repairability." - "Its frontend, backend, visual-analysis
component, AI-assisted processing, and external lookup integrations form
the foundation of the workflow." - "The next stage is improving
reliability, validating results across more products, and measuring
whether users actually repair more and discard less."

**Closing line:**

"RepairWise is built around a simple idea: before replacing a product,
make it easier to understand whether repairing it is a realistic
option."

------------------------------------------------------------------------

## 8. Questions a judge or reviewer may ask

### "Does RepairWise actually repair the product?"

No. RepairWise is a decision-support and discovery tool. It helps users
explore product condition, possible repairability, parts availability,
and repair services. The physical repair is carried out by the user or a
repair professional.

### "Does the shopping integration display actual products?"

Describe the current interface accurately. The integration is intended
to search for matching parts/listings and support an availability check.
If the current demo only displays an availability indication rather than
a browsable list of product results, say so. It is not an e-commerce
checkout system.

### "Does a search result mean the part will fit?"

No. A search result only indicates that a potentially relevant listing
was found. Exact model and part compatibility must be checked
separately.

### "Can the AI guarantee that a product is repairable?"

No. AI output is advisory and depends on the available input and
successful processing. A technician may need to inspect the product,
particularly for internal or safety-critical faults.

### "What happens if the AI response is incomplete?"

The application may receive a partial assessment. The correct behavior
is to communicate that the assessment is incomplete and avoid treating
missing information as a positive finding.

### "How does this reduce waste?"

It aims to reduce avoidable replacement by making repair information,
parts discovery, and repair-service discovery easier to access. Actual
waste reduction must be measured through completed repairs and products
kept in use.

### "Is it a mobile app?"

The final demo path is a web application. A native Android APK was not
completed and verified as part of this handoff.

### "What would you build next?"

-   Improve assessment reliability and handling of partial AI responses.
-   Expand and evaluate computer-vision coverage across product types
    and damage conditions.
-   Improve part matching using exact product models and part
    identifiers.
-   Verify repair-service listings and improve location coverage.
-   Add user accounts and cloud-synced assessment history.
-   Add structured feedback on whether a user repaired or replaced the
    product.
-   Measure repair outcomes and estimated waste avoided.
-   Complete security, privacy, performance, and deployment work for
    production use.

------------------------------------------------------------------------

## 9. Suggested 2--3 minute presentation flow

1.  **0:00--0:20 --- Problem:** explain why repair is often harder to
    choose than replacement.
2.  **0:20--0:40 --- Solution:** introduce RepairWise and its
    repair-first purpose.
3.  **0:40--1:10 --- Assessment:** show product submission and explain
    the backend/computer-vision/AI flow.
4.  **1:10--1:35 --- Results:** show the actual assessment output and
    explain its advisory nature.
5.  **1:35--2:05 --- Next steps:** demonstrate parts lookup and
    repair-shop discovery, only to the extent they work in the demo.
6.  **2:05--2:25 --- Continuity:** show assessment history if time
    permits.
7.  **2:25--2:50 --- Impact and future work:** connect repair decisions
    to waste reduction and name the next validation steps.

Keep the demo focused on one complete user journey. A working end-to-end
flow is more convincing than quickly showing many screens without
explaining how they connect.

------------------------------------------------------------------------

## 10. Final accuracy checklist for the presenter

Before recording or presenting, verify these points in the actual
running build:

-   [ ] The frontend loads and the main navigation works.
-   [ ] An assessment can be submitted successfully.
-   [ ] The backend receives the request.
-   [ ] The computer-vision component returns the expected output for
    the demo image.
-   [ ] The assessment result displays the fields that were actually
    returned.
-   [ ] Any partial or missing AI content is clearly identified.
-   [ ] Shopping lookup behavior is described as search/availability
    checking unless product listings are visibly displayed.
-   [ ] No claim of exact part compatibility is made without
    verification.
-   [ ] Maps results load before claiming live repair-shop discovery.
-   [ ] History is described as browser-local.
-   [ ] The project is described as a web demo, not a completed native
    Android application.
-   [ ] Waste reduction is presented as the intended impact, not as an
    already measured outcome.

------------------------------------------------------------------------

## 11. Bottom line

RepairWise is a connected web prototype that brings product assessment
and repair-oriented discovery into one user journey. Its value is not
simply that it uses AI or computer vision; it is that these components
are aimed at a practical decision: **should the user investigate repair
before replacing the product?**

The strongest presentation is honest and specific:

-   Show the working workflow.
-   Explain what each component contributes.
-   Distinguish search signals and AI suggestions from verified facts.
-   Be transparent about prototype limitations.
-   Tie every feature back to making repair easier and reducing
    avoidable waste.

That is the clearest way to communicate both the technical work and the
real-world purpose of RepairWise.

------------------------------------------------------------------------

## Reference

-   Arbiter Hacks V1 --- Official challenge page:
    https://arbiter-hacks-v1.devpost.com/
-   Arbiter Hacks V1 --- Official rules and judging criteria:
    https://arbiter-hacks-v1.devpost.com/rules

**Document note:** The named
`RepairWise_Technical_Implementation_Guide.md` was not available in the
accessible project files during preparation. This guide therefore uses
the known RepairWise development/handoff context and the official
Arbiter Hacks V1 brief. Reconcile exact route names, API behavior, model
outputs, and provider configuration against the final repository before
making stronger implementation claims.
