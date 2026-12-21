# Customer Conversations

## Conversation 1

### Participant

- Name: Hari Ram Satya
- Role: Forward Deployed Engineer Intern at Buki
- Company stage: Startup
- Approximate monthly LLM spend: ₹1,000
- Interview time: 10-12mins
- Permission to release quotes: Given

### Three direct quotes

> We use LLM to understand the user query and write a query to fetch the database

> Its a Very Good Idea would definetly use it

> Would provide data based on data visibilty and knowing how it is stored

### Biggest surprise

I was surprised that he used LLMs to translate user questions into database queries but was unfamiliar with how prompt caching and batch processing could lower the bill. He also said that knowing how the app stores and exposes data would affect what he was willing to share.

### Product decisions from the notes

- Show caching and batching separately in the savings report. Explain how repeated input and requests that can wait affect each estimate.
- Explain browser draft storage in the landing FAQ and show which model, usage, and savings details become public before someone creates a share link.

## Conversation 2

### Participant

- Name: Isithore
- Role: Software Development Engineer Intern
- Company stage: Startup
- Approximate monthly LLM spend: ₹850
- Interview time: 10- 11mins
- Permission to release quotes: Given


### Three direct quotes

> I select the model I need by looking at the models and select the model that can do the work or use the model that my TL tells me to use

> I view my model spendings in the Providers usage monitoring system

> Even thought the tool is free to use. I would only use if It looks safe else no

### Biggest surprise

I was surprised that free access alone would not convince him to try the tool. He already checks spending in the provider’s usage dashboard, and he needs to trust an external tool before entering even basic usage information.

### Product decisions from the notes

- Keep manual entry based on aggregate usage figures that users can copy from their provider dashboard, such as monthly requests and average token counts. The calculator needs no provider account connection or API key.
- Show the price, task-specific quality tier, and trade-off for each qualifying alternative so users can discuss a proposed switch with their tech lead.
- Show results before asking for contact details and require an explicit choice before sharing a report publicly.

## Conversation 3

### Participant

- Name: Daintyna Sharon
- Role: Product Manager at Infosys
- Company stage: Enterprise services company
- Approximate monthly LLM spend: ₹38,000–₹59,000
- Interview time: 11 - 13 mins
- Permission to release quotes: Approximate Info Can be released

### Three direct quotes

> We default to flagship models during prototyping and only revisit cost after a spike or a latency complaint

> A cheaper model isn't blocked by price it's blocked by the fear of silent edge case regressions

> Don't ask for raw prompts or customer payloads on day one, prove the math on anonymized token telemetry first

### Biggest surprise

I was surprised that maintaining evaluations and catching regressions on edge cases could delay model switching or routing even when a team already knew cheaper options existed. The team tends to revisit its model choice after a cost spike or latency complaint.

### Product decisions from the notes

- Let users estimate costs with aggregate token and request counts. Keep raw prompts and customer payloads out of the manual flow.
- Apply the selected task and quality requirements before ranking models. Flag alternatives that need workload validation and suggest testing representative examples before migrating.
- Show the calculation steps and pricing sources so teams can check the estimate against their own usage. Present routing as a scenario that needs confirmation before it contributes to headline savings.
