from decimal import Decimal

import pytest

from common.units import UnitConversionError, convert_quantity


def test_convert_mass_and_volume_units():
    assert convert_quantity(Decimal("2.5"), "kg", "g") == Decimal("2500.0000")
    assert convert_quantity(500, "ml", "l") == Decimal("0.5000")
    assert convert_quantity(2, "dozen", "pcs") == Decimal("24.0000")


def test_reject_negative_or_incompatible_units():
    with pytest.raises(UnitConversionError):
        convert_quantity(-5, "g", "kg")

    with pytest.raises(UnitConversionError):
        convert_quantity(100, "g", "ml")
