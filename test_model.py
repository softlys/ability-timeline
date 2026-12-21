import unittest
from model import analyze


class ReplayTests(unittest.TestCase):
    def test_rules(self):
        dash = lambda t: {"second": t, "skill": "dash"}
        self.assertRaises(ValueError, analyze, [dash(2), dash(1)])
        self.assertRaises(ValueError, analyze, [{"second":0,"skill":"jump"}])
        self.assertEqual([v for _, v in analyze([dash(t) for t in (0,1,2,20)])],
                         ["cast | 70 energy","cooldown | 80 energy","cast | 60 energy","cast | 70 energy"])
        self.assertEqual(analyze([{"second":0,"skill":"burst"},dash(0),dash(1)])[-2:],
                         [("0s / dash","low energy | 20 energy"),("1s / dash","cast | 0 energy")])
