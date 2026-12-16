import models from "../../data/models.json"
import pricing from "../../data/pricing.json"
import quality from "../../data/model-tiers.json"
import { validateCatalogue } from "./catalogue"

export const productionCatalogue = validateCatalogue({ models, pricing, quality })

