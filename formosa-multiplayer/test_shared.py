import time
import unittest
import server


def player(x, z, model=-1, upper=False):
    state = [x, z, 0, 0, model, 0, 0, 0, 0, 0]
    return [None, state, '', [], [0, 36, upper], 0, [False, 1], [], None, None,
            0, [0, 0], None, (time.monotonic(), []), 0, True, -10, []]


class SharedStreet(unittest.TestCase):
    def test_reservation(self):
        lot = server.garage52()
        x, z = lot[0][:2]
        a = player(x, z)
        self.assertFalse(server.reserve52(lot, player(x, z, upper=True), 'b', 0))
        self.assertFalse(server.reserve52(lot, player(x+10, z), 'b', 0))
        self.assertTrue(server.reserve52(lot, a, 'a', 0))
        self.assertFalse(server.reserve52(lot, player(x, z), 'b', 0))
        a[1][4] = 0
        a[1][0] += 15
        server.update52(lot, a, 'a', 0)
        self.assertEqual(lot[0][3], 36)
        server.update52(lot, a, 'a', -1)
        self.assertTrue(server.reserve52(lot, player(x+15, z), 'b', 0))

    def test_same_layer_and_direct_range(self):
        peers = {k: player(x, 0, 0) for k, x in zip('abc', (0, 60, 120))}
        self.assertEqual(server.source52(peers, 'b', {}), 'a')
        self.assertEqual(server.source52(peers, 'c', {}), 'c')
        peers['b'][4][2] = True
        self.assertEqual(server.source52(peers, 'b', {}), 'b')
        peers['b'][4][2] = False
        peers['a'][13] = (time.monotonic()-2, [])
        self.assertEqual(server.source52(peers, 'b', {}), 'b')

    def test_witness_scope(self):
        peers = {k: player(x, 0) for k, x in zip('abcd', (0, 5, 70, 4))}
        peers['a'][12] = [0]*14
        peers['d'][4][2] = True
        event = ['market1', 0, 10, 55]
        server.witness54(peers, 'a', event, 1)
        server.witness54(peers, 'a', event, 1.01)
        server.witness54(peers, 'a', ['invalid', 0, 0, 55], 2)
        server.witness54(peers, 'a', ['market1', 430, 0, 55], 3)
        self.assertEqual([len(p[17]) for p in peers.values()], [0, 1, 0, 0])
