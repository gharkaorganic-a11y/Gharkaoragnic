import React from "react";
import { ShoppingBag } from "lucide-react";
import Card from "../ui/Card";
import FieldLabel from "../ui/FieldLabel";
import Input from "../ui/Input";

const GoogleShoppingCard = ({ product, handleChange }) => (
  <Card icon={ShoppingBag} title="Google Shopping & Product Identifiers">
    <div className="space-y-4">
      <p className="text-xs leading-relaxed text-[#616161]">
        Enter identifiers and category details exactly as shown on the product
        packaging or supplier records. Optional fields stay out of product
        structured data until you provide them. If each size has a different
        barcode or SKU, create a separate product listing for each one.
      </p>

      <div>
        <FieldLabel subtitle="Your real internal product or inventory code.">
          SKU
        </FieldLabel>
        <Input
          name="sku"
          value={product.sku || ""}
          onChange={handleChange}
          placeholder="Enter the product SKU"
        />
      </div>

      <div>
        <FieldLabel subtitle="Barcode digits only; validated before saving.">
          GTIN / Barcode
        </FieldLabel>
        <Input
          name="gtin"
          value={product.gtin || ""}
          onChange={handleChange}
          inputMode="numeric"
          maxLength={14}
          placeholder="8, 12, 13, or 14 digits"
        />
      </div>

      <div>
        <FieldLabel subtitle="Manufacturer-assigned part number, if available.">
          Manufacturer Part Number (MPN)
        </FieldLabel>
        <Input
          name="mpn"
          value={product.mpn || ""}
          onChange={handleChange}
          placeholder="Enter the actual MPN"
        />
      </div>

      <div>
        <FieldLabel subtitle="Use the exact Google taxonomy name or category ID.">
          Google Product Category
        </FieldLabel>
        <Input
          name="googleProductCategory"
          value={product.googleProductCategory || ""}
          onChange={handleChange}
          placeholder="Enter the Google product category"
        />
      </div>

      <div>
        <FieldLabel subtitle="The product's actual country of origin.">
          Country of Origin
        </FieldLabel>
        <Input
          name="countryOfOrigin"
          value={product.countryOfOrigin || ""}
          onChange={handleChange}
          placeholder="Enter country of origin"
        />
      </div>

      <div>
        <FieldLabel subtitle="Select the item's actual condition.">
          Product Condition
        </FieldLabel>
        <select
          name="condition"
          value={product.condition || "new"}
          onChange={handleChange}
          className="w-full rounded-sm border border-gray-300 bg-white px-4 py-2.5 text-[15px] text-[#212121] outline-none focus:border-[#2874F0] focus:ring-2 focus:ring-[#2874F0]/20">
          <option value="new">New</option>
          <option value="used">Used</option>
          <option value="refurbished">Refurbished</option>
        </select>
      </div>

      <div>
        <FieldLabel subtitle="Choose No only if the manufacturer has not assigned a GTIN or MPN.">
          Manufacturer Identifiers Exist
        </FieldLabel>
        <select
          name="identifierExists"
          value={String(product.identifierExists ?? "")}
          onChange={handleChange}
          className="w-full rounded-sm border border-gray-300 bg-white px-4 py-2.5 text-[15px] text-[#212121] outline-none focus:border-[#2874F0] focus:ring-2 focus:ring-[#2874F0]/20">
          <option value="">Not specified</option>
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>
      </div>
    </div>
  </Card>
);

export default GoogleShoppingCard;
