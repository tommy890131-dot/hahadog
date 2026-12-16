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

    def test_expired_claim_can_be_reclaimed_even_if_first_player_pauses(self):
        lot = server.garage52()
        p = player(*lot[0][:2])
        self.assertTrue(server.reserve52(lot, p, 'a', 0))
        lot[0][6] = time.monotonic() - 1
        self.assertTrue(server.reserve52(lot, p, 'b', 0))

    def test_claim_expires_before_late_driver_update(self):
        lot = server.garage52()
        p = player(*lot[0][:2])
        self.assertTrue(server.reserve52(lot, p, 'a', 0))
        lot[0][6] = time.monotonic() - 1
        p[1][4] = 0
        server.update52(lot, p, 'a', 0)
        self.assertFalse(lot[0][5])

    def test_capacities_and_trip_change(self):
        for model, capacity in [(0,2), (1,4), (2,10)]:
            peers = {i: player(1, 0) for i in range(capacity)}
            peers['driver'] = driver = player(0, 0, model)
            for i in range(capacity-1):
                self.assertIsNone(server.join_seat(peers, i, 'driver', 1))
            self.assertEqual(server.join_seat(peers, capacity-1, 'driver', 1), '車輛已滿座')
            driver[6][1] += 1
            self.assertFalse(server.seats(peers))

    def test_driver_and_passenger_awarded_once(self):
        key = 'tp7:regression'
        peers = {'a': player(0,0,0), 'b': player(0,0)}
        self.addCleanup(server.convoys.pop, key, None)
        self.addCleanup(server.best60.pop, key, None)
        self.addCleanup(server.depots62.pop, key, None)
        self.assertIsNone(server.join_seat(peers, 'b', 'a', 1))
        for uid in peers:
            server.team_action(key, uid, 'join')
        server.team_action(key, 'a', 'start')
        for stop in [(1623,1446),(1624,1317),(1491,1174),(62,915)]:
            for uid,p in peers.items():
                p[1][:2] = stop
                server.track(key, uid, p[1], peers)
                server.track(key, uid, p[1], peers)
        for p in peers.values():
            self.assertEqual((p[5],p[14]), (1,600))
        self.assertGreater(server.best60[key], 0)

    def test_rally(self):
        key='tp7:rally'
        self.addCleanup(server.convoys.pop,key,None)
        peers={'a':player(1623,1446),'b':player(1639,1446)}
        for uid in peers:
            server.team_action(key,uid,'join')
        team=server.convoys[key]
        server.team_action(key,'b','rally')
        self.assertFalse(team.get('rally'))
        server.team_action(key,'a','rally')
        server.team_action(key,'a','start',peers)
        self.assertFalse(team['ready'])
        peers['b'][1][0]=1638
        peers['b'][4][2]=True
        self.assertEqual(server.assembled61(team,peers),['a'])
        peers['b'][4][2]=False
        server.team_action(key,'b','start',peers)
        self.assertFalse(team['ready'])
        server.team_action(key,'a','start',peers)
        self.assertTrue(team['ready'])

    def test_depot_progress(self):
        key='tp7:depot'
        self.addCleanup(server.depots62.pop,key,None)
        self.addCleanup(server.sum62.pop,'driver',None)
        payouts=[server.delivery62(key,['driver']) for _ in range(8)]
        self.assertEqual(payouts,[0,200,200,400,400,600,600,600])
        self.assertEqual(server.sum62['driver'],sum(payouts))

    def test_outfit65(self):
        legacy=[0]*14
        self.assertTrue(server.world49(legacy))
        self.assertTrue(server.world49(legacy+[7,4]))
        for extra in ([1],[8,0],[0,5],[-1,0],[True,0],[0,0,0]):
            self.assertFalse(server.world49(legacy+extra))
