from decimal import Decimal

# Conversion factors to canonical base units:
# Mass -> g, Volume -> ml, Count -> pcs
UNIT_FACTORS: dict[str, tuple[str, Decimal]] = {
    "g": ("g", Decimal("1")),
    "kg": ("g", Decimal("1000")),
    "mg": ("g", Decimal("0.001")),
    "lb": ("g", Decimal("453.59237")),
    "oz": ("g", Decimal("28.34952")),
    "ml": ("ml", Decimal("1")),
    "l": ("ml", Decimal("1000")),
    "tbsp": ("ml", Decimal("15")),
    "tsp": ("ml", Decimal("5")),
    "cup": ("ml", Decimal("240")),
    "pcs": ("pcs", Decimal("1")),
    "unit": ("pcs", Decimal("1")),
    "dozen": ("pcs", Decimal("12")),
}


class UnitConversionError(ValueError):
    """Raised when converting incompatible or unknown culinary units."""


def convert_quantity(quantity: Decimal | float | int, from_unit: str, to_unit: str) -> Decimal:
    """Convert a positive/zero culinary quantity between compatible units."""
    qty = Decimal(str(quantity))
    if qty < 0:
        raise UnitConversionError("Quantity cannot be negative.")

    src = from_unit.strip().lower()
    dst = to_unit.strip().lower()
    if src not in UNIT_FACTORS:
        raise UnitConversionError(f"Unsupported source unit: {from_unit}")
    if dst not in UNIT_FACTORS:
        raise UnitConversionError(f"Unsupported target unit: {to_unit}")

    src_dim, src_factor = UNIT_FACTORS[src]
    dst_dim, dst_factor = UNIT_FACTORS[dst]
    if src_dim != dst_dim:
        raise UnitConversionError(f"Incompatible unit dimensions: {from_unit} -> {to_unit}")

    base_qty = qty * src_factor
    return (base_qty / dst_factor).quantize(Decimal("0.0001"))
