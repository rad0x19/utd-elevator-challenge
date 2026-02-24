export default class Elevator {
  constructor() {
    this.currentFloor = 0
    this.stops = 0
    this.floorsTraversed = 0
    this.requests = []
    this.riders = []
    this._direction = 'up'
  }

  dispatch() {
    if (!this.requests.length) return

    this._direction = this.requests[0].currentFloor >= this.currentFloor ? 'up' : 'down'

    while (this.requests.length || this.riders.length) {
      const hasTargetsInDirection = this._hasTargetsInDirection()

      if (!hasTargetsInDirection) {
        this._direction = this._direction === 'up' ? 'down' : 'up'
        if (!this._hasTargetsInDirection()) break
      }

      if (this._direction === 'up') {
        this.moveUp()
      } else {
        this.moveDown()
      }
    }
  }

  _hasTargetsInDirection() {
    const pickupFloors = this.requests.map(r => r.currentFloor)
    const dropoffFloors = this.riders.map(r => r.dropOffFloor)
    const allTargets = [...pickupFloors, ...dropoffFloors]

    if (this._direction === 'up') {
      return allTargets.some(f => f > this.currentFloor)
    } else {
      return allTargets.some(f => f < this.currentFloor)
    }
  }

  goToFloor(person) {
    this._moveTo(person.currentFloor)
    this.stops++
    this.hasPickup()

    this._moveTo(person.dropOffFloor)
    this.stops++
    this.hasDropoff()
  }

  _moveTo(targetFloor) {
    while (this.currentFloor !== targetFloor) {
      if (this.currentFloor < targetFloor) {
        this._rawMoveUp()
      } else {
        this._rawMoveDown()
      }
    }
  }

  _rawMoveUp() {
    this.currentFloor++
    this.floorsTraversed++
  }

  _rawMoveDown() {
    if (this.currentFloor > 0) {
      this.currentFloor--
      this.floorsTraversed++
    }
  }

  moveUp() {
    this.currentFloor++
    this.floorsTraversed++
    if (this.hasStop()) {
      this.stops++
      this.hasPickup()
      this.hasDropoff()
    }
  }

  moveDown() {
    if (this.currentFloor > 0) {
      this.currentFloor--
      this.floorsTraversed++
      if (this.hasStop()) {
        this.stops++
        this.hasPickup()
        this.hasDropoff()
      }
    }
  }

  hasStop() {
    return this.hasPickupOnFloor() || this.hasDropoffOnFloor()
  }

  hasPickupOnFloor() {
    return this.requests.some(request => request.currentFloor === this.currentFloor)
  }

  hasDropoffOnFloor() {
    return this.riders.some(rider => rider.dropOffFloor === this.currentFloor)
  }

  hasPickup() {
    const pickups = this.requests.filter(request => request.currentFloor === this.currentFloor)
    pickups.forEach(person => {
      this.riders.push(person)
      this.requests.splice(this.requests.indexOf(person), 1)
    })
  }

  hasDropoff() {
    this.riders = this.riders.filter(rider => rider.dropOffFloor !== this.currentFloor)
  }

  checkReturnToLoby() {
    const currentHour = new Date().getHours()
    return this.riders.length === 0 && currentHour < 12
  }

  returnToLoby() {
    while (this.currentFloor > 0) {
      this._rawMoveDown()
    }
  }

  reset() {
    this.currentFloor = 0
    this.stops = 0
    this.floorsTraversed = 0
    this.requests = []
    this.riders = []
    this._direction = 'up'
  }
}
