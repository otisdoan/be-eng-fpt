#!/bin/bash

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== Testing Room Management APIs ===${NC}\n"

# Step 1: Login as John
echo -e "${BLUE}1. Login as john@example.com${NC}"
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}')
TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"access_token":"[^"]*"' | cut -d'"' -f4)
echo "Token: $TOKEN"
echo ""

# Step 2: Create a room
echo -e "${BLUE}2. Create a new room${NC}"
CREATE_ROOM_RESPONSE=$(curl -s -X POST http://localhost:3000/rooms \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name":"English Practice Room","description":"Practice speaking English","maxParticipants":10}')
echo $CREATE_ROOM_RESPONSE | python3 -m json.tool
ROOM_ID=$(echo $CREATE_ROOM_RESPONSE | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
echo -e "${GREEN}Room ID: $ROOM_ID${NC}"
echo ""

# Step 3: Get room details
echo -e "${BLUE}3. Get room details${NC}"
curl -s -X GET http://localhost:3000/rooms/$ROOM_ID \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
echo ""

# Step 4: List all rooms
echo -e "${BLUE}4. List all rooms${NC}"
curl -s -X GET http://localhost:3000/rooms \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
echo ""

# Step 5: Login as test user
echo -e "${BLUE}5. Login as test@example.com${NC}"
TEST_LOGIN_RESPONSE=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}')
TEST_TOKEN=$(echo $TEST_LOGIN_RESPONSE | grep -o '"access_token":"[^"]*"' | cut -d'"' -f4)
TEST_USER_ID=$(echo $TEST_LOGIN_RESPONSE | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
echo "Test User Token: $TEST_TOKEN"
echo "Test User ID: $TEST_USER_ID"
echo ""

# Step 6: Join room as test user
echo -e "${BLUE}6. Join room as test user${NC}"
curl -s -X POST http://localhost:3000/rooms/$ROOM_ID/join \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TEST_TOKEN" | python3 -m json.tool
echo ""

# Step 7: Get room members
echo -e "${BLUE}7. Get room members${NC}"
curl -s -X GET http://localhost:3000/rooms/$ROOM_ID/members \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
echo ""

# Step 8: Mute test user (as monitor)
echo -e "${BLUE}8. Mute test user (as monitor John)${NC}"
curl -s -X PUT http://localhost:3000/rooms/$ROOM_ID/members/$TEST_USER_ID/mute \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
echo ""

# Step 9: Try to unmute as test user (should fail)
echo -e "${BLUE}9. Try to unmute as test user (should fail - only monitor can unmute)${NC}"
curl -s -X PUT http://localhost:3000/rooms/$ROOM_ID/members/$TEST_USER_ID/unmute \
  -H "Authorization: Bearer $TEST_TOKEN" | python3 -m json.tool
echo ""

# Step 10: Unmute as monitor
echo -e "${BLUE}10. Unmute test user as monitor${NC}"
curl -s -X PUT http://localhost:3000/rooms/$ROOM_ID/members/$TEST_USER_ID/unmute \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
echo ""

# Step 11: Add room topic
echo -e "${BLUE}11. Add room topic${NC}"
curl -s -X POST http://localhost:3000/rooms/$ROOM_ID/topics \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"content":"What are your hobbies?"}' | python3 -m json.tool
echo ""

# Step 12: Get room topics
echo -e "${BLUE}12. Get room topics${NC}"
curl -s -X GET http://localhost:3000/rooms/$ROOM_ID/topics \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
echo ""

echo -e "${GREEN}=== All tests completed! ===${NC}"
