import requests
import sys
import json
from datetime import datetime

class CyberPazAPITester:
    def __init__(self, base_url="https://8b3fb60e-dc37-4ba9-8362-84f7b42c8791.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.test_player_id = None
        self.tests_run = 0
        self.tests_passed = 0

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}" if not endpoint.startswith('http') else endpoint
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test the root API endpoint"""
        return self.run_test("Root API Endpoint", "GET", "", 200)

    def test_game_stats(self):
        """Test getting game statistics"""
        return self.run_test("Game Statistics", "GET", "stats", 200)

    def test_game_content(self):
        """Test getting game content"""
        print("\n📚 Testing Game Content APIs...")
        
        # Test phishing messages
        success1, phishing_data = self.run_test("Phishing Messages", "GET", "phishing-messages", 200)
        if success1:
            if 'good' in phishing_data and 'bad' in phishing_data:
                print(f"   ✅ Phishing data structure correct: {len(phishing_data['good'])} good, {len(phishing_data['bad'])} bad messages")
            else:
                print("   ❌ Phishing data structure incorrect")
        
        # Test cyberbullying messages
        success2, cyberbullying_data = self.run_test("Cyberbullying Messages", "GET", "cyberbullying-messages", 200)
        if success2:
            if 'normal' in cyberbullying_data and 'bullying' in cyberbullying_data:
                print(f"   ✅ Cyberbullying data structure correct: {len(cyberbullying_data['normal'])} normal, {len(cyberbullying_data['bullying'])} bullying messages")
            else:
                print("   ❌ Cyberbullying data structure incorrect")
        
        # Test fake news messages (NEW LEVEL 3)
        success3, fakenews_data = self.run_test("Fake News Messages", "GET", "fake-news-messages", 200)
        if success3:
            if 'real' in fakenews_data and 'fake' in fakenews_data:
                print(f"   ✅ Fake News data structure correct: {len(fakenews_data['real'])} real, {len(fakenews_data['fake'])} fake messages")
                # Show some examples
                if fakenews_data['fake']:
                    print(f"   📰 Example fake news: {fakenews_data['fake'][0]['text']}")
                if fakenews_data['real']:
                    print(f"   📰 Example real news: {fakenews_data['real'][0]['text']}")
            else:
                print("   ❌ Fake News data structure incorrect")
        
        return success1 and success2 and success3

    def test_store_skins(self):
        """Test getting store skins"""
        success, store_data = self.run_test("Store Skins", "GET", "store/skins", 200)
        if success and 'skins' in store_data:
            print(f"   ✅ Store has {len(store_data['skins'])} skins available")
            for skin in store_data['skins'][:3]:  # Show first 3 skins
                print(f"   - {skin['name']}: {skin['price']} coins")
        return success

    def test_player_registration(self):
        """Test player registration"""
        test_name = f"TestPlayer_{datetime.now().strftime('%H%M%S')}"
        success, player_data = self.run_test(
            "Player Registration",
            "POST",
            "players",
            200,
            data={"name": test_name}
        )
        
        if success and 'id' in player_data:
            self.test_player_id = player_data['id']
            print(f"   ✅ Player registered with ID: {self.test_player_id}")
            print(f"   ✅ Player name: {player_data.get('name')}")
            print(f"   ✅ Initial coins: {player_data.get('coins', 0)}")
            return True
        return False

    def test_get_player(self):
        """Test getting player data"""
        if not self.test_player_id:
            print("❌ No test player ID available")
            return False
        
        return self.run_test(
            "Get Player Data",
            "GET",
            f"players/{self.test_player_id}",
            200
        )[0]

    def test_update_player(self):
        """Test updating player data"""
        if not self.test_player_id:
            print("❌ No test player ID available")
            return False
        
        update_data = {
            "coins": 50,
            "level1_score": 15,
            "level2_unlocked": True
        }
        
        success, updated_data = self.run_test(
            "Update Player Data",
            "PUT",
            f"players/{self.test_player_id}",
            200,
            data=update_data
        )
        
        if success:
            print(f"   ✅ Updated coins: {updated_data.get('coins')}")
            print(f"   ✅ Updated level1_score: {updated_data.get('level1_score')}")
            print(f"   ✅ Level 2 unlocked: {updated_data.get('level2_unlocked')}")
        
        return success

    def test_level_completion(self):
        """Test level completion"""
        if not self.test_player_id:
            print("❌ No test player ID available")
            return False
        
        # Test Level 1 completion
        level1_data = {
            "player_id": self.test_player_id,
            "level": 1,
            "score": 12,
            "coins_earned": 24
        }
        
        success1, result1 = self.run_test(
            "Level 1 Completion",
            "POST",
            "level-complete",
            200,
            data=level1_data
        )
        
        if success1:
            print(f"   ✅ Level 1 completion successful")
            print(f"   ✅ Should unlock Level 2 (score >= 10)")
        
        # Test Level 2 completion
        level2_data = {
            "player_id": self.test_player_id,
            "level": 2,
            "score": 8,
            "coins_earned": 16
        }
        
        success2, result2 = self.run_test(
            "Level 2 Completion",
            "POST",
            "level-complete",
            200,
            data=level2_data
        )
        
        if success2:
            print(f"   ✅ Level 2 completion successful")
            print(f"   ✅ Should unlock Level 3 (score >= 5)")
        
        # Test Level 3 completion (NEW)
        level3_data = {
            "player_id": self.test_player_id,
            "level": 3,
            "score": 75,
            "coins_earned": 30
        }
        
        success3, result3 = self.run_test(
            "Level 3 Completion",
            "POST",
            "level-complete",
            200,
            data=level3_data
        )
        
        if success3:
            print(f"   ✅ Level 3 completion successful")
            print(f"   ✅ High score should qualify for certificate (score >= 50)")
        
        return success1 and success2 and success3

    def test_store_purchase(self):
        """Test store skin purchase"""
        if not self.test_player_id:
            print("❌ No test player ID available")
            return False
        
        # First, ensure player has enough coins
        self.run_test(
            "Update Player Coins for Purchase",
            "PUT",
            f"players/{self.test_player_id}",
            200,
            data={"coins": 100}
        )
        
        # Try to buy a skin
        purchase_data = {
            "player_id": self.test_player_id,
            "skin_id": "cyber_knight"
        }
        
        success, purchase_result = self.run_test(
            "Buy Skin",
            "POST",
            "store/buy-skin",
            200,
            data=purchase_data
        )
        
        if success:
            print(f"   ✅ Purchase result: {purchase_result.get('message')}")
            print(f"   ✅ Purchase success: {purchase_result.get('success')}")
        
        # Try to buy the same skin again (should fail)
        success2, purchase_result2 = self.run_test(
            "Buy Same Skin Again (Should Fail)",
            "POST",
            "store/buy-skin",
            200,
            data=purchase_data
        )
        
        if success2 and not purchase_result2.get('success'):
            print(f"   ✅ Correctly prevented duplicate purchase: {purchase_result2.get('message')}")
        
        return success

    def test_level_progression(self):
        """Test the complete level progression system"""
        if not self.test_player_id:
            print("❌ No test player ID available")
            return False
        
        print("\n🎯 Testing Level Progression System...")
        
        # Get initial player state
        success, initial_player = self.run_test(
            "Get Initial Player State",
            "GET",
            f"players/{self.test_player_id}",
            200
        )
        
        if success:
            print(f"   📊 Initial state - L1: {initial_player.get('level1_score', 0)}, L2 unlocked: {initial_player.get('level2_unlocked', False)}, L3 unlocked: {initial_player.get('level3_unlocked', False)}")
        
        # Complete Level 1 with high score to unlock Level 2
        level1_completion = {
            "player_id": self.test_player_id,
            "level": 1,
            "score": 15,  # >= 10 should unlock Level 2
            "coins_earned": 30
        }
        
        success1, _ = self.run_test(
            "Complete Level 1 (High Score)",
            "POST",
            "level-complete",
            200,
            data=level1_completion
        )
        
        # Check if Level 2 is unlocked
        success, updated_player = self.run_test(
            "Check Level 2 Unlock",
            "GET",
            f"players/{self.test_player_id}",
            200
        )
        
        if success:
            level2_unlocked = updated_player.get('level2_unlocked', False)
            print(f"   ✅ Level 2 unlocked: {level2_unlocked}")
            if not level2_unlocked:
                print("   ❌ Level 2 should be unlocked with score >= 10")
                return False
        
        # Complete Level 2 with score >= 5 to unlock Level 3
        level2_completion = {
            "player_id": self.test_player_id,
            "level": 2,
            "score": 6,  # >= 5 should unlock Level 3
            "coins_earned": 18
        }
        
        success2, _ = self.run_test(
            "Complete Level 2 (Unlock Level 3)",
            "POST",
            "level-complete",
            200,
            data=level2_completion
        )
        
        # Check if Level 3 is unlocked
        success, final_player = self.run_test(
            "Check Level 3 Unlock",
            "GET",
            f"players/{self.test_player_id}",
            200
        )
        
        if success:
            level3_unlocked = final_player.get('level3_unlocked', False)
            print(f"   ✅ Level 3 unlocked: {level3_unlocked}")
            if not level3_unlocked:
                print("   ❌ Level 3 should be unlocked with Level 2 score >= 5")
                return False
            
            # Show final progression state
            print(f"   📊 Final progression - L1: {final_player.get('level1_score', 0)}, L2: {final_player.get('level2_score', 0)}, L3: {final_player.get('level3_score', 0)}")
            print(f"   💰 Total coins: {final_player.get('coins', 0)}")
        
        return success1 and success2

    def test_certificate_requirements(self):
        """Test certificate requirements (all 3 levels completed)"""
        if not self.test_player_id:
            print("❌ No test player ID available")
            return False
        
        print("\n🏆 Testing Certificate Requirements...")
        
        # Set up player with all levels completed at required scores
        certificate_player_data = {
            "level1_score": 12,  # >= 10 required
            "level2_score": 7,   # >= 5 required  
            "level3_score": 55,  # >= 50 required for certificate
            "level2_unlocked": True,
            "level3_unlocked": True,
            "coins": 200
        }
        
        success, updated_player = self.run_test(
            "Set Certificate-Qualifying Scores",
            "PUT",
            f"players/{self.test_player_id}",
            200,
            data=certificate_player_data
        )
        
        if success:
            l1_score = updated_player.get('level1_score', 0)
            l2_score = updated_player.get('level2_score', 0)
            l3_score = updated_player.get('level3_score', 0)
            
            print(f"   📊 Certificate check - L1: {l1_score} (need ≥10), L2: {l2_score} (need ≥5), L3: {l3_score} (need ≥50)")
            
            qualifies = l1_score >= 10 and l2_score >= 5 and l3_score >= 50
            print(f"   🏆 Qualifies for certificate: {qualifies}")
            
            if not qualifies:
                print("   ❌ Player should qualify for certificate with these scores")
                return False
            else:
                print("   ✅ Player meets all certificate requirements")
        
        return success

    def test_error_handling(self):
        """Test error handling for invalid requests"""
        print("\n🚨 Testing Error Handling...")
        
        # Test getting non-existent player
        success1, _ = self.run_test(
            "Get Non-existent Player",
            "GET",
            "players/invalid-id",
            404
        )
        
        # Test updating non-existent player
        success2, _ = self.run_test(
            "Update Non-existent Player",
            "PUT",
            "players/invalid-id",
            404,
            data={"coins": 100}
        )
        
        # Test level completion for non-existent player
        success3, _ = self.run_test(
            "Level Complete Non-existent Player",
            "POST",
            "level-complete",
            404,
            data={"player_id": "invalid-id", "level": 1, "score": 10, "coins_earned": 20}
        )
        
        return success1 and success2 and success3

def main():
    print("🎮 Starting Guardianes de la CiberPaz API Tests")
    print("=" * 60)
    
    tester = CyberPazAPITester()
    
    # Run all tests
    tests = [
        tester.test_root_endpoint,
        tester.test_game_stats,
        tester.test_game_content,
        tester.test_store_skins,
        tester.test_player_registration,
        tester.test_get_player,
        tester.test_update_player,
        tester.test_level_completion,
        tester.test_level_progression,
        tester.test_certificate_requirements,
        tester.test_store_purchase,
        tester.test_error_handling
    ]
    
    for test in tests:
        try:
            test()
        except Exception as e:
            print(f"❌ Test failed with exception: {str(e)}")
    
    # Print final results
    print("\n" + "=" * 60)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All backend API tests passed!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())