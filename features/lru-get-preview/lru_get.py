"""Complete LRUCache.get, then run: python3 lru_get.py"""

from collections import OrderedDict
import unittest

MISS = object()  # Compare this sentinel with "is".


class LRUCache:
    def __init__(self, entries):
        """Load (key, value) pairs from least to most recently used."""
        self._entries = OrderedDict(entries)

    def contains(self, key):
        """Return whether key is cached. Leave recency unchanged."""
        return key in self._entries

    def value(self, key):
        """Read an existing key without changing recency."""
        return self._entries[key]

    def mark_mru(self, key):
        """Move an existing key to the most-recent end."""
        self._entries.move_to_end(key)

    # Exercise
    def get(self, key):
        """Return MISS on absence or the cached value on a hit.

        Keep the cache unchanged on a miss.
        Mark the key most recent on a hit.
        """
        raise NotImplementedError("Complete get(key)")
    # End exercise


class GetTests(unittest.TestCase):
    # Cases
    def test_miss(self):
        cache = LRUCache([("P", 8), ("Q", 3)])
        self.assertIs(cache.get("Z"), MISS)
        self.assertEqual(list(cache._entries.items()),
                         [("P", 8), ("Q", 3)])

    def test_hit(self):
        cache = LRUCache([("M", 0), ("N", 5)])
        self.assertEqual(cache.get("M"), 0)
        self.assertEqual(list(cache._entries.items()),
                         [("N", 5), ("M", 0)])
    # End cases


if __name__ == "__main__":
    unittest.main()
